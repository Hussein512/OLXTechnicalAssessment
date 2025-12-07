import React from 'react';
import { Button } from 'antd';
import { ArrowLeftOutlined, ArrowRightOutlined } from '@ant-design/icons';
import { useTranslation } from 'react-i18next';

type PageHeaderProps = {
  title: React.ReactNode;
  onBack?: () => void;
  className?: string;
};

const PageHeader: React.FC<PageHeaderProps> = ({
  title,
  onBack,
  className,
}) => {
  const { i18n } = useTranslation();
  const isArabic = i18n.language?.startsWith('ar');
  const backIcon = isArabic ? <ArrowRightOutlined /> : <ArrowLeftOutlined />;
  const containerClass = ['page-header', className].filter(Boolean).join(' ');

  return (
    <div className={containerClass}>
      {onBack && (
        <Button icon={backIcon} onClick={onBack} type="text" size="large" />
      )}
      <h1>{title}</h1>
    </div>
  );
};

export default PageHeader;

