import React from 'react';
import { Card } from 'antd';
import { Category } from 'types/adTypes';
import CategoryGrid from 'component/common/category-grid/category-grid';

type ChooseCategoriesProps = {
  title: string;
  categories: Category[];
  renderIcon: (category: Category) => React.ReactNode;
  onCategoryClick: (category: Category) => void;
};

const ChooseCategories: React.FC<ChooseCategoriesProps> = ({
  title,
  categories,
  renderIcon,
  onCategoryClick,
}) => (
  <Card title={title} className="step-card">
    <CategoryGrid
      title=""
      categories={categories}
      renderIcon={renderIcon}
      onCategoryClick={onCategoryClick}
      variant="list"
      showArrow
    />
  </Card>
);

export default ChooseCategories;

