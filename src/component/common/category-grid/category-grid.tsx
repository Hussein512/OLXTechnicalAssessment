import React, { useMemo } from 'react';
import { useTranslation } from 'react-i18next';
import { ArrowLeftOutlined, ArrowRightOutlined } from '@ant-design/icons';
import { Category } from 'types/adTypes';

type CategoryWithMeta = Category & {
  parent_id?: number;
  parent?: { id?: number };
  displayPriority?: number;
  display_priority?: number;
};

const getParentId = (category: CategoryWithMeta) =>
  category.parentId ?? category.parent_id ?? category.parent?.id ?? null;

const getDisplayPriority = (category: CategoryWithMeta) =>
  category.displayPriority ?? category.display_priority;

const getCategoryPriority = (category: CategoryWithMeta) => {
  const displayPriority = getDisplayPriority(category);
  if (typeof displayPriority === 'number') {
    return displayPriority;
  }
  return Number.MAX_SAFE_INTEGER;
};

type CategoryGridProps = {
  title: string;
  categories: Category[];
  renderIcon: (category: Category) => React.ReactNode;
  onCategoryClick: (category: Category) => void;
  variant?: 'grid' | 'list';
  showArrow?: boolean;
};

const CategoryGrid: React.FC<CategoryGridProps> = ({
  title,
  categories,
  renderIcon,
  onCategoryClick,
  variant = 'grid',
  showArrow = false,
}) => {
  const { i18n } = useTranslation();
  const isArabic = i18n.language?.startsWith('ar');
  const ArrowIcon = isArabic ? ArrowLeftOutlined : ArrowRightOutlined;

  const orderedCategories = useMemo(() => {
    const topLevelCategories = categories.filter((cat) => !getParentId(cat as CategoryWithMeta));
    return [...topLevelCategories].sort((a, b) => {
      const priorityDiff =
        getCategoryPriority(a as CategoryWithMeta) - getCategoryPriority(b as CategoryWithMeta);
      if (priorityDiff !== 0) return priorityDiff;
      return a.name.localeCompare(b.name);
    });
  }, [categories]);

  if (!orderedCategories.length) return null;

  return (
    <section className="categories-section">
      <h2 className="section-title">{title}</h2>
      <div className={variant === 'list' ? 'categories-list' : 'categories-grid'}>
        {orderedCategories.map((category) => {
          const displayName = isArabic ? category.name_l1 ?? category.name : category.name;
          const content = (
            <>
              <div className="category-icon">{renderIcon(category)}</div>
              <div className="category-name">{displayName}</div>
              {showArrow && (
                <span className="category-arrow">
                  <ArrowIcon />
                </span>
              )}
            </>
          );

          return (
            <div
              key={category.id}
              className={`category-card ${variant}`}
              onClick={() => onCategoryClick(category)}
            >
              {content}
            </div>
          );
        })}
      </div>
    </section>
  );
};

export default CategoryGrid;

