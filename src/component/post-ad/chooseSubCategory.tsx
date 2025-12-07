import React, { useEffect, useState } from 'react';
import { Card, Button, Alert } from 'antd';
import { ArrowLeftOutlined, LeftOutlined, RightOutlined } from '@ant-design/icons';
import { Category } from 'types/adTypes';
import { useTranslation } from 'react-i18next';

type ChooseSubCategoryProps = {
  title: string;
  categories: Category[];
  subcategories: Category[];
  selectedCategory: Category | null;
  selectedLeafId?: Category['id'] | null;
  onCategorySelect: (category: Category) => void;
  onLeafSelect: (subcategory: Category) => void;
  onBack: () => void;
  backLabel?: string;
  emptyLabel?: string;
};

const ChooseSubCategory: React.FC<ChooseSubCategoryProps> = ({
  title,
  categories,
  subcategories,
  selectedCategory,
  selectedLeafId = null,
  onCategorySelect,
  onLeafSelect,
  onBack,
  backLabel = 'Back',
  emptyLabel = 'No subcategories found for this category.',
}) => {
  const { i18n } = useTranslation();
  const isArabic = i18n.language?.startsWith('ar');
  const ArrowIcon = isArabic ? LeftOutlined : RightOutlined;
  const [activeSubcategoryId, setActiveSubcategoryId] = useState<Category['id'] | null>(null);

  useEffect(() => {
    setActiveSubcategoryId(null);
  }, [selectedCategory]);

  const activeSubcategory =
    subcategories.find((subcategory) => subcategory.id === activeSubcategoryId) || null;
  const childCategories = activeSubcategory?.children || [];

  const handleSubcategoryClick = (subcategory: Category) => {
    setActiveSubcategoryId(subcategory.id);

    if (!subcategory.children?.length) {
      onLeafSelect(subcategory);
    }
  };

  const handleChildCategoryClick = (subcategory: Category) => {
    onLeafSelect(subcategory);
  };

  return (
    <Card
      title={title}
      className="step-card"
      extra={
        <Button icon={<ArrowLeftOutlined />} onClick={onBack} type="text">
          {backLabel}
        </Button>
      }
    >
      <div className="subcategory-layout">
        <div className="subcategory-column">
          {categories.map((cat) => {
            const isActive = selectedCategory?.id === cat.id;
            const displayName = isArabic ? cat.name_l1 || cat.name : cat.name;
            return (
              <div
                key={cat.id}
                className={`subcategory-category-row ${isActive ? 'active' : ''}`}
                onClick={() => onCategorySelect(cat)}
              >
                <span className="subcategory-name">{displayName}</span>
                <ArrowIcon className="subcategory-arrow" />
              </div>
            );
          })}
        </div>
        <div className="subcategory-column">
          {subcategories.map((sub) => {
            const hasChildren = !!sub.children?.length;
            const isActive = activeSubcategoryId === sub.id;
            const displayName = isArabic ? sub.name_l1 || sub.name : sub.name;
            return (
              <div
                key={sub.id}
                className={`subcategory-card ${isActive ? 'active' : ''}`}
                onClick={() => handleSubcategoryClick(sub)}
              >
                <span className="subcategory-name">{displayName}</span>
                {hasChildren && <ArrowIcon className="subcategory-arrow" />}
              </div>
            );
          })}
          {!subcategories.length && <Alert type="info" showIcon message={emptyLabel} />}
        </div>
        <div className="subcategory-column">
          {childCategories.map((child) => {
            const isActive = selectedLeafId === child.id;
            const displayName = isArabic ? child.name_l1 || child.name : child.name;
            return (
              <div
                key={child.id}
                className={`subcategory-card ${isActive ? 'active' : ''}`}
                onClick={() => handleChildCategoryClick(child)}
              >
                <span>{displayName}</span>
              </div>
            );
          })}
          {!childCategories.length && activeSubcategory && (
            <Alert type="info" showIcon message="No further subcategories." />
          )}
        </div>
      </div>
    </Card>
  );
};

export default ChooseSubCategory;
