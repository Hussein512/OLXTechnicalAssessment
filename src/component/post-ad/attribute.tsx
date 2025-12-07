import React, { useEffect, useMemo, useState } from 'react';
import { useTranslation } from 'react-i18next';
import { Alert, Checkbox, DatePicker, Form, Input, InputNumber, Select, Spin, Tag } from 'antd';
import { fetchCategoryFields } from 'api/olx.api';
import { CategoryField, FieldChoice } from 'types/adTypes';

const BASE_ORDER = 10;
const EXTRA_BASE_ORDER = 30;
const resolveOrder = (value: unknown, fallback: number) =>
  typeof value === 'number' ? (value as number) : fallback;

type SupportedLang = 'en' | 'ar';

const resolveLang = (lang?: string): SupportedLang => (lang?.startsWith('ar') ? 'ar' : 'en');

const getLocalizedFieldLabel = (field: any, lang: SupportedLang, fallback: string) => {
  const baseName = field.name || field.slug;
  const englishLabel = field.label || baseName || fallback;
  const arabicLabel = field.label_l1 || englishLabel;
  const localizedLabel = lang === 'ar' ? arabicLabel : englishLabel;
  return baseName || localizedLabel || fallback;
};

const getLocalizedChoiceLabel = (choice: any, lang: SupportedLang) => {
  const englishLabel = choice.label || String(choice.value);
  const arabicLabel = choice.label_l1 || englishLabel;
  return lang === 'ar' ? arabicLabel : englishLabel;
};

type AttributeProps = {
  categorySlug?: string | null;
  emptyLabel?: string;
  loadingLabel?: string;
  errorLabel?: string;
  onFieldsLoaded?: (fields: CategoryField[]) => void;
};

const { TextArea } = Input;
const { Option } = Select;

type FieldChoiceWithParent = FieldChoice & { parentId: string };

type DependentStructure = {
  hasChildren: boolean;
  parentChoices: FieldChoice[];
  childrenByParent: Record<string, FieldChoiceWithParent[]>;
  baseFields: CategoryField[];
  flattenedFields: CategoryField[];
  parentField: CategoryField;
  childField: CategoryField;
  apiChildChoices?: Record<string, FieldChoiceWithParent[]>;
};

type RequestState = {
  loading: boolean;
  error: string | null;
};

const resolveFieldType = (valueType?: string): CategoryField['type'] => {
  switch (valueType) {
    case 'enum_multiple':
      return 'multiselect';
    case 'enum':
    case 'choice':
      return 'select';
    default:
      return 'text';
  }
};

const normalizeField = (field: any, index: number, lang: SupportedLang): CategoryField => ({
  id: String(field.id ?? `field-${index}`),
  name: field.name || field.slug || `field-${index}`,
  label: getLocalizedFieldLabel(field, lang, `Field ${index + 1}`),
  type: resolveFieldType(field.valueType),
  required: !!(field.isMandatory),
  placeholder: field.placeholder,
  choices: (field.choices || []).map((choice: any) => ({
    id: choice.id ?? choice.value,
    value: String(choice.value),
    label: getLocalizedChoiceLabel(choice, lang),
  })),
  order:
    typeof field.displayPriority === 'number'
      ? field.displayPriority
      : typeof field.order === 'number'
        ? field.order
        : EXTRA_BASE_ORDER + index,
});

const normalizeApiChildren = (choices: Record<string, any[]>, lang: SupportedLang) =>
  Object.entries(choices || {}).reduce((acc, [parentKeyRaw, list]) => {
    const parentKey = String(parentKeyRaw ?? '').trim();
    const normalized = (Array.isArray(list) ? list : []).map((choice: any) => ({
      id: choice.id ?? choice.value,
      value: String(choice.value),
      label: getLocalizedChoiceLabel(choice, lang),
      parentId: parentKey,
    })) as FieldChoiceWithParent[];
    acc[parentKey] = normalized;
    return acc;
  }, {} as Record<string, FieldChoiceWithParent[]>);

const buildStructure = (
  data: any,
  lang: SupportedLang,
  childSources?: any[] | null,
): DependentStructure | null => {
  const flatFields = Array.isArray(data.flatFields) ? data.flatFields : [];
  const childrenFields =
    data.childrenFields && Object.keys(data.childrenFields || {}).length > 0 ? data.childrenFields : null;

  // No childrenFields: flatten everything
  if (!childrenFields) {
    const flattenedFields = flatFields
      .map((field: any, index: number) => normalizeField(field, index, lang))
      .sort(
        (a: CategoryField, b: CategoryField) =>
          (a.order ?? Number.MAX_SAFE_INTEGER) - (b.order ?? Number.MAX_SAFE_INTEGER),
      );

    return {
      hasChildren: false,
      parentChoices: [],
      childrenByParent: {},
      baseFields: flattenedFields,
      flattenedFields,
      parentField: {
        id: '',
        name: '',
        label: '',
        type: 'select',
        required: false,
        order: BASE_ORDER,
        choices: [],
      },
      childField: {
        id: '',
        name: '',
        label: '',
        type: 'select',
        required: false,
        order: BASE_ORDER + 1,
        choices: [],
      },
    };
  }

  // With childrenFields: pick parent as lowest displayPriority in flatFields
  const parentFieldRaw =
    [...flatFields].sort(
      (a: any, b: any) =>
        resolveOrder(a?.displayPriority, Number.MAX_SAFE_INTEGER) -
        resolveOrder(b?.displayPriority, Number.MAX_SAFE_INTEGER),
    )[0] || flatFields[0] || {};

  const parentOrder = resolveOrder(parentFieldRaw.displayPriority, BASE_ORDER);

  const childPrototype: any =
    (Object.values(childrenFields).flat()?.[0] as any) || { name: 'child', label: 'Child', valueType: 'enum' };

  const childOrderCandidates = (Object.values(childrenFields)
    .flat() as any[]).map((choice: any) => choice?.displayPriority)
    .filter((p: any) => typeof p === 'number') as number[];

  const childOrder =
    childOrderCandidates.length > 0
      ? Math.min(...childOrderCandidates)
      : parentOrder + 1;

  const parentField: CategoryField = {
    id: String(parentFieldRaw.id ?? 'parent-field'),
    name: parentFieldRaw.name || parentFieldRaw.slug || 'parent',
    label: getLocalizedFieldLabel(parentFieldRaw, lang, 'Parent'),
    type: 'select',
    required: true,
    placeholder: parentFieldRaw.placeholder,
    choices: (parentFieldRaw.choices || []).map((choice: any) => ({
      id: choice.id ?? choice.value,
      value: String(choice.value),
      label: getLocalizedChoiceLabel(choice, lang),
      order: typeof choice.displayPriority === 'number' ? choice.displayPriority : choice.popularityRank ?? 0,
    })).sort((a: any, b: any) => (a.order ?? 0) - (b.order ?? 0)).map((choice: any) => {
      const { order, ...rest } = choice;
      void order;
      return rest;
    }),
    order: parentOrder,
  };

  const childrenByParent: Record<string, FieldChoiceWithParent[]> = Object.entries(childrenFields || {}).reduce(
    (acc, [parentValueRaw, childList]) => {
      const parentValue = String(parentValueRaw ?? '').trim();
      const ensureBucket = (key: string) => {
        const bucketKey = key.trim();
        if (!acc[bucketKey]) acc[bucketKey] = [];
        return bucketKey;
      };

      const normalized = (Array.isArray(childList) ? childList : [])
        .map((choice: any) => {
          const parentIdRaw =
            choice.parentId ??
            choice.parent_id ??
            choice.parent?.id ??
            choice.parentValue ??
            choice.parent_value ??
            choice.parent ??
            parentValue;
          const bucketKey =
            parentIdRaw !== undefined && parentIdRaw !== null && String(parentIdRaw).trim() !== ''
              ? String(parentIdRaw).trim()
              : parentValue;
          return {
            id: choice.id ?? choice.value,
            value: String(choice.value),
            label: getLocalizedChoiceLabel(choice, lang),
            parentId: bucketKey,
            order: typeof choice.displayPriority === 'number' ? choice.displayPriority : choice.popularityRank ?? 0,
          };
        })
        .sort((a: any, b: any) => (a.order ?? 0) - (b.order ?? 0))
        .map((choice: any) => {
          const { order, ...rest } = choice;
          void order;
          return rest as FieldChoiceWithParent;
        });

      normalized.forEach((choice) => {
        const bucketKey = ensureBucket(choice.parentId);
        acc[bucketKey].push(choice);
      });

      return acc;
    },
    {} as Record<string, FieldChoiceWithParent[]>,
  );

  const childField: CategoryField = {
    id: String(childPrototype.id ?? 'child-field'),
    name: parentFieldRaw.childName || childPrototype.name || `${parentField.name}Child`,
    label: parentFieldRaw.childLabel || getLocalizedFieldLabel(childPrototype, lang, 'Child'),
    type: 'select',
    required: true,
    placeholder: childPrototype.placeholder,
    choices: [], // will be set per parent selection
    order: childOrder,
  };

  const apiChildSource = (childSources || []).find(
    (source: any) => String(source?.id) === String(childField.id),
  );
  const apiChildChoices =
    apiChildSource && apiChildSource.choices && typeof apiChildSource.choices === 'object'
      ? normalizeApiChildren(apiChildSource.choices, lang)
      : undefined;

  const baseFields: CategoryField[] = flatFields
    .filter((f: any) => f !== parentFieldRaw)
    .map((field: any, index: number) => normalizeField(field, index, lang))
    .sort(
      (a: CategoryField, b: CategoryField) =>
        (a.order ?? Number.MAX_SAFE_INTEGER) - (b.order ?? Number.MAX_SAFE_INTEGER),
    );

  return {
    hasChildren: true,
    parentChoices: parentField.choices || [],
    childrenByParent,
    baseFields,
    flattenedFields: [],
    parentField,
    childField,
    apiChildChoices,
  };
};

const Attribute: React.FC<AttributeProps> = ({
  categorySlug,
  emptyLabel = 'No attributes for this category.',
  loadingLabel = 'Loading attributes…',
  errorLabel = 'Unable to load attributes.',
  onFieldsLoaded,
}) => {
  const { i18n } = useTranslation();
  const currentLang = resolveLang(i18n.language);
  const [request, setRequest] = useState<RequestState>({ loading: false, error: null });
  const [structure, setStructure] = useState<DependentStructure | null>(null);
  const [selectedParent, setSelectedParent] = useState<string | undefined>();
  const form = Form.useFormInstance();

  useEffect(() => {
    let isMounted = true;

    const loadFields = async () => {
      if (!categorySlug) {
        if (!isMounted) return;
        setStructure(null);
        setSelectedParent(undefined);
        setRequest({ loading: false, error: null });
        onFieldsLoaded?.([]);
        return;
      }

      try {
        setRequest({ loading: true, error: null });
        const data = await fetchCategoryFields(categorySlug);
        const dataValues = Object.values(data || {});

        const firstValue = dataValues[0];
        const childrenFieldsCandidate =
          firstValue && typeof firstValue === 'object' ? (firstValue as any)?.childrenFields : undefined;
        const childSources =
          childrenFieldsCandidate && Object.keys(childrenFieldsCandidate || {}).length > 0
            ? Object.values(childrenFieldsCandidate)
            : undefined;

        const detected = dataValues.find((value: any) => value?.flatFields) as any;
        const flattened =
          detected?.flatFields && Array.isArray(detected.flatFields)
            ? detected.flatFields
            : (dataValues.flat() as any[]);

        const built = buildStructure(
          { ...(detected || {}), flatFields: flattened, childrenFields: detected?.childrenFields },
          currentLang,
          childSources,
        );

        if (!isMounted) return;
        setStructure(built);
        setSelectedParent(undefined);
      } catch (err) {
        console.error('Error loading attributes', err);
        if (isMounted) {
          setRequest({ loading: false, error: errorLabel });
          setStructure(null);
        }
      } finally {
        if (isMounted) {
          setRequest((prev) => ({ ...prev, loading: false }));
        }
      }
    };

    loadFields();
    return () => {
      isMounted = false;
    };
  }, [categorySlug, errorLabel, currentLang, onFieldsLoaded]);

  const baseFields = useMemo<CategoryField[]>(() => {
    if (!structure) return [];
    return structure.hasChildren ? structure.baseFields : structure.flattenedFields;
  }, [structure]);

  const orderedFields = useMemo(() => {
    return [...baseFields].sort(
      (a: CategoryField, b: CategoryField) =>
        (a.order ?? Number.MAX_SAFE_INTEGER) - (b.order ?? Number.MAX_SAFE_INTEGER),
    );
  }, [baseFields]);

  const childChoices = useMemo<FieldChoiceWithParent[]>(() => {
    if (!structure?.hasChildren) return [];
    const parentKey = selectedParent ? String(selectedParent).trim() : '';
    const source = structure.apiChildChoices ?? structure.childrenByParent;
    const specific = parentKey ? source[parentKey] || [] : [];
    const fallbackAll = Object.values(source).flat();
    return specific.length > 0 ? specific : fallbackAll;
  }, [structure, selectedParent]);

  const emittedFields = useMemo<CategoryField[]>(() => {
    if (!structure) return [];
    if (!structure.hasChildren) return structure.flattenedFields;

    return [
      { ...structure.parentField, choices: structure.parentChoices },
      { ...structure.childField, choices: childChoices },
      ...structure.baseFields,
    ].sort(
      (a: CategoryField, b: CategoryField) =>
        (a.order ?? Number.MAX_SAFE_INTEGER) - (b.order ?? Number.MAX_SAFE_INTEGER),
    );
  }, [structure, childChoices]);

  useEffect(() => {
    if (!structure) {
      onFieldsLoaded?.([]);
      return;
    }
    onFieldsLoaded?.(emittedFields);
  }, [structure, emittedFields, onFieldsLoaded]);

  const handleParentChange = (value: string) => {
    setSelectedParent(value);
    if (structure?.hasChildren) {
      form?.setFieldsValue?.({
        [structure.parentField.name]: value,
        [structure.childField.name]: undefined,
      });
    }
  };

  const handleChildChange = (value: string) => {
    if (structure?.hasChildren) {
      form?.setFieldsValue?.({ [structure.childField.name]: value });
    }
  };

  const renderDependent = () => {
    if (!structure?.hasChildren) return null;
    const parentPlaceholder = `Select ${structure.parentField.label.toLowerCase()}`;
    const childPlaceholder = selectedParent
      ? `Select ${structure.childField.label.toLowerCase()}`
      : `Select ${structure.parentField.label.toLowerCase()} first`;

    return (
      <>
        <Form.Item
          name={structure.parentField.name}
          label={structure.parentField.label}
          rules={[{ required: true, message: `${structure.parentField.label} is required` }]}
        >
          <Select
            placeholder={parentPlaceholder}
            size="large"
            allowClear
            onChange={handleParentChange}
            value={selectedParent}
          >
            {structure.parentChoices.map((choice) => (
              <Option key={choice.id} value={choice.value}>
                {choice.label}
              </Option>
            ))}
          </Select>
        </Form.Item>

        <Form.Item
          name={structure.childField.name}
          label={structure.childField.label}
          rules={[{ required: true, message: `${structure.childField.label} is required` }]}
        >
          <Select
            placeholder={childPlaceholder}
            size="large"
            allowClear
            disabled={!selectedParent}
            onChange={handleChildChange}
          >
            {childChoices.map((choice) => (
              <Option key={choice.id} value={choice.value}>
                {choice.label}
              </Option>
            ))}
          </Select>
        </Form.Item>
      </>
    );
  };

  const renderField = (field: CategoryField) => {
    const rules = field.required ? [{ required: true, message: `${field.label} is required` }] : [];
    const commonProps = {
      key: field.id,
      name: field.name,
      label: field.label,
      rules,
    };

    switch (field.type) {
      case 'select':
        return (
          <Form.Item {...commonProps}>
            <Select placeholder={field.placeholder || `Select ${field.label}`} size="large" allowClear>
              {field.choices?.map((choice) => (
                <Option key={choice.id} value={choice.value}>
                  {choice.label}
                </Option>
              ))}
            </Select>
          </Form.Item>
        );
      case 'multiselect':
        return (
          <Form.Item label={field.label} required={field.required} colon={false}>
            <Form.Item noStyle shouldUpdate>
              {({ getFieldValue, setFieldsValue }) => {
                const selectedValues: string[] = getFieldValue(field.name) || [];
                const toggleValue = (value: string) => {
                  const current = Array.isArray(selectedValues) ? selectedValues : [];
                  const next = current.includes(value)
                    ? current.filter((v) => v !== value)
                    : [...current, value];
                  setFieldsValue({ [field.name]: next });
                };
                return (
                  <div style={{ display: 'flex', flexWrap: 'wrap', gap: 8 }}>
                    {field.choices?.map((choice) => {
                      const checked = selectedValues.includes(choice.value);
                      return (
                        <Tag.CheckableTag
                          key={choice.id}
                          checked={checked}
                          onChange={() => toggleValue(choice.value)}
                          style={{
                            padding: '6px 12px',
                            borderRadius: 16,
                            border: checked ? '1px solid #1890ff' : '1px solid #d9d9d9',
                            background: checked ? '#e6f7ff' : '#fff',
                            color: checked ? '#1890ff' : 'inherit',
                          }}
                        >
                          {choice.label}
                        </Tag.CheckableTag>
                      );
                    })}
                  </div>
                );
              }}
            </Form.Item>
          </Form.Item>
        );
      case 'number':
        return (
          <Form.Item {...commonProps}>
            <InputNumber
              style={{ width: '100%' }}
              placeholder={field.placeholder}
              size="large"
              min={field.validation?.min}
              max={field.validation?.max}
            />
          </Form.Item>
        );
      case 'textarea':
        return (
          <Form.Item {...commonProps}>
            <TextArea rows={4} placeholder={field.placeholder} />
          </Form.Item>
        );
      case 'date':
        return (
          <Form.Item {...commonProps}>
            <DatePicker style={{ width: '100%' }} size="large" />
          </Form.Item>
        );
      case 'checkbox':
        return (
          <Form.Item {...commonProps} valuePropName="checked">
            <Checkbox>{field.placeholder || field.label}</Checkbox>
          </Form.Item>
        );
      case 'text':
      default:
        return (
          <Form.Item {...commonProps}>
            <Input placeholder={field.placeholder} size="large" />
          </Form.Item>
        );
    }
  };

  return (
    <Spin spinning={request.loading} tip={loadingLabel}>
      {request.error && <Alert type="error" message={request.error} showIcon style={{ marginBottom: 16 }} />}
      {!request.loading && !request.error && !orderedFields.length && (
        <Alert type="info" message={emptyLabel} showIcon style={{ marginBottom: 16 }} />
      )}
      {renderDependent()}
      {orderedFields.map(renderField)}
    </Spin>
  );
};

export default Attribute;
