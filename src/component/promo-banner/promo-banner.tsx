import React from 'react';
import { Button } from 'antd';

type PromoBannerProps = {
  title: string;
  description: string;
  buttonLabel: string;
  onButtonClick: () => void;
};

const PromoBanner: React.FC<PromoBannerProps> = ({
  title,
  description,
  buttonLabel,
  onButtonClick,
}) => {
  return (
    <section className="promo-banners">
      <div className="promo-banner primary">
        <div className="banner-content">
          <h2>{title}</h2>
          <p>{description}</p>
          <Button type="primary" size="large" onClick={onButtonClick}>
            {buttonLabel}
          </Button>
        </div>
      </div>
    </section>
  );
};

export default PromoBanner;

