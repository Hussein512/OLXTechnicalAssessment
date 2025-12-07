import React, { useEffect, useMemo, useState } from 'react';
import { Form, Input, Card, message, Spin } from 'antd';
import { useTranslation } from 'react-i18next';
import { useNavigate } from 'react-router-dom';
import { Category } from 'types/adTypes';
import { fetchCategories } from 'api/olx.api';
import CategoryIcon from 'component/common/category-icon/category-icon';
import ChooseCategories from 'component/post-ad/chooseCategories';
import ChooseSubCategory from 'component/post-ad/chooseSubCategory';
import Attribute from 'component/post-ad/attribute';
import PageHeader from 'component/header/page-header';

type Stage = 'category' | 'subcategory' | 'attributes';

const PostAd: React.FC = () => {
  const { t } = useTranslation();
  const navigate = useNavigate();
  const [form] = Form.useForm();
  const [stage, setStage] = useState<Stage>('category');
  const [selection, setSelection] = useState<{
    categoryId: Category['id'] | null;
    leafId: Category['id'] | null;
  }>({
    categoryId: null,
    leafId: null,
  });
  const [categories, setCategories] = useState<Category[]>([]);
  const [loadingCategories, setLoadingCategories] = useState(true);

  const topLevelCategories = useMemo(
    () => categories.filter((cat) => !cat.parentId),
    [categories]
  );

  const selectedCategory = useMemo(
    () =>
      selection.categoryId
        ? categories.find((cat) => cat.id === selection.categoryId) || null
        : null,
    [categories, selection.categoryId]
  );

  const subcategories = useMemo(
    () => selectedCategory?.children || [],
    [selectedCategory]
  );

  const selectedLeafCategory = useMemo(
    () =>
      selection.leafId
        ? subcategories.find((cat) => cat.id === selection.leafId) || null
        : null,
    [subcategories, selection.leafId]
  );

  useEffect(() => {
    loadCategories();
  }, []);

  const loadCategories = async () => {
    try {
      setLoadingCategories(true);
      const data = await fetchCategories();
      setCategories(data);
    } catch (error) {
      message.error(t('errorLoadingCategories'));
      console.error('Error loading categories:', error);
    } finally {
      setLoadingCategories(false);
    }
  };

  const handleCategorySelect = async (category: Category) => {
    setSelection({ categoryId: category.id, leafId: null });
    form.setFieldsValue({ category: category.id, subcategory: undefined });

    setStage('subcategory');
  };

  const handleLeafSelect = async (subcategory: Category) => {
    setSelection((prev) => ({ ...prev, leafId: subcategory.id }));
    form.setFieldsValue({ subcategory: subcategory.id });
    setStage('attributes');
  };

  const goBackToCategories = () => {
    setStage('category');
    setSelection({ categoryId: null, leafId: null });
    form.resetFields();
  };

  const renderCategoryIcon = (category: Category) => <CategoryIcon category={category} />;

  const renderCategorySelectionPage = () => (
    <ChooseCategories
      title={t('chooseCategory')}
      categories={categories}
      renderIcon={renderCategoryIcon}
      onCategoryClick={handleCategorySelect}
    />
  );

  const renderSubcategorySelectionPage = () => (
    <ChooseSubCategory
      title={t('subcategory')}
      categories={topLevelCategories}
      subcategories={subcategories}
      selectedCategory={selectedCategory}
      selectedLeafId={selection.leafId}
      onCategorySelect={handleCategorySelect}
      onLeafSelect={handleLeafSelect}
      onBack={goBackToCategories}
      backLabel={t('back')}
      emptyLabel={t('noSubcategories') || 'No subcategories found for this category.'}
    />
  );

  const renderAttributesPage = () => (
    <Card title={t('attributes')} className="step-card">
      <Form form={form} layout="vertical">
        <Form.Item name="category" hidden>
          <Input />
        </Form.Item>
        <Form.Item name="subcategory" hidden>
          <Input />
        </Form.Item>
        <Attribute
          categorySlug={selectedLeafCategory?.slug || selectedCategory?.slug}
        />
      </Form>
    </Card>
  );

  useEffect(() => {
    if (selection.categoryId) {
      form.setFieldsValue({ category: selection.categoryId });
    }
    if (selection.leafId) {
      form.setFieldsValue({ subcategory: selection.leafId });
    }
  }, [form, selection.categoryId, selection.leafId]);

  if (loadingCategories) {
    return (
      <div className="loading-container">
        <Spin size="large" tip={t('loading')} />
      </div>
    );
  }

  return (
    <div className="post-ad-container">
      <PageHeader
        className="post-ad-header"
        onBack={() => navigate('/')}
        title={t('postYourAd')}
      />

      <div className="step-content">
        {stage === 'category' && renderCategorySelectionPage()}
        {stage === 'subcategory' && renderSubcategorySelectionPage()}
        {stage === 'attributes' && renderAttributesPage()}
      </div>
    </div>
  );
};

export default PostAd;
