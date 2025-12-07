import React from 'react';
import { Row, Col, Card, Button } from 'antd';
import { HeartOutlined, EnvironmentOutlined, RightOutlined } from '@ant-design/icons';
import { Ad } from 'types/adTypes';

type AdsSectionProps = {
  title: string;
  ads: Ad[];
  formatPrice: (price: number, currency: string) => string;
  formatDate: (dateString: string) => string;
  viewMoreLabel: string;
};

const AdsSection: React.FC<AdsSectionProps> = ({
  title,
  ads,
  formatPrice,
  formatDate,
  viewMoreLabel,
}) => {
  if (!ads.length) return null;

  return (
    <section className="ads-section">
      <div className="section-header">
        <h2 className="section-title">{title}</h2>
        <Button type="link" className="view-more">
          {viewMoreLabel} <RightOutlined />
        </Button>
      </div>
      <Row gutter={[16, 16]}>
        {ads.slice(0, 4).map((ad) => (
          <Col key={ad.id} xs={12} sm={12} md={6} lg={6}>
            <Card
              hoverable
              className="ad-card"
              cover={
                <div className="ad-image-wrapper">
                  <img alt={ad.title} src={ad.images[0]} />
                  <div className="heart-icon">
                    <HeartOutlined />
                  </div>
                </div>
              }
            >
              <div className="ad-info">
                <div className="ad-price">{formatPrice(ad.price, ad.currency)}</div>
                <div className="ad-title">{ad.title}</div>
                <div className="ad-meta">
                  <span className="ad-location">
                    <EnvironmentOutlined /> {ad.location}
                  </span>
                  <span className="ad-date">{formatDate(ad.date)}</span>
                </div>
              </div>
            </Card>
          </Col>
        ))}
      </Row>
    </section>
  );
};

export default AdsSection;

