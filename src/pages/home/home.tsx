import React, { useState, useEffect, useMemo } from 'react';
import { Spin, message } from 'antd';
import { useTranslation } from 'react-i18next';
import { useNavigate } from 'react-router-dom';
import { Ad, Category } from 'types/adTypes';
import { fetchCategories } from 'api/olx.api';
import { fetchAdsSimulated } from 'data/sampleAds';
import CategoryNavigation from 'component/category-nav/category-nav';
import CategoryGrid from 'component/common/category-grid/category-grid';
import CategoryIcon from 'component/common/category-icon/category-icon';
import HomeFooter from 'component/footer/home-footer';
import AdsSection from 'component/ads-section/ads-section';
import PromoBanner from 'component/promo-banner/promo-banner';

const Home: React.FC = () => {
  const { t } = useTranslation();
  const navigate = useNavigate();
  const [data, setData] = useState<{ categories: Category[]; ads: Ad[] }>({
    categories: [],
    ads: [],
  });
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const loadHomeData = async () => {
      try {
        setLoading(true);
        const [fetchedCategories, fetchedAds] = await Promise.all([
          fetchCategories(),
          fetchAdsSimulated(1200),
        ]);
        setData({ categories: fetchedCategories, ads: fetchedAds });
      } catch (error) {
        message.error(t('errorLoadingCategories'));
        console.error('Error loading home data:', error);
        setData({ categories: [], ads: [] });
      } finally {
        setLoading(false);
      }
    };

    loadHomeData();
  }, []);

  const formatPrice = (price: number, currency: string) => {
    return `${price.toLocaleString()} ${currency}`;
  };

  const formatDate = (dateString: string) => {
    const date = new Date(dateString);
    const now = new Date();
    const diffTime = Math.abs(now.getTime() - date.getTime());
    const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24));

    if (diffDays === 1) return t('today');
    if (diffDays === 2) return t('yesterday');
    return `${diffDays} ${t('daysAgo')}`;
  };

  const topCategories = useMemo(() => {
    const findCategoryById = (list: Category[], id: number): Category | undefined => {
      for (const cat of list) {
        if (cat.id === id) return cat;
        if (cat.children && cat.children.length) {
          const found = findCategoryById(cat.children, id);
          if (found) return found;
        }
      }
      return undefined;
    };

    const desiredTopIds = [51, 60, 70, 43, 739, 56, 19, 50];
    return desiredTopIds
      .map((id) => findCategoryById(data.categories, id))
      .filter((cat): cat is Category => Boolean(cat));
  }, [data.categories]);

  const adsByCategory = useMemo(
    () => ({
      cars: data.ads.filter((ad) => ad.category === 'Cars'),
      properties: data.ads.filter((ad) => ad.category === 'Properties'),
      phones: data.ads.filter((ad) => ad.category === 'Mobile Phones'),
    }),
    [data.ads],
  );

  if (loading) {
    return (
      <div className="loading-container">
        <Spin size="large" tip={t('loading')} />
      </div>
    );
  }

  return (
    <div className="home-page">
      <CategoryNavigation categories={data.categories} topCategories={topCategories} />

      {/* Main Content */}
      <div className="home-content">
        <PromoBanner
          title={t('sellYourItemFast')}
          description={t('postAdFree')}
          buttonLabel={t('postAnAd')}
          onButtonClick={() => navigate('/post-ad')}
        />

        <CategoryGrid
          title={t('allCategories')}
          categories={data.categories}
          renderIcon={(category) => <CategoryIcon category={category} />}
          onCategoryClick={(category) => navigate('/post-ad', { state: { categoryId: category.id } })}
        />

        <AdsSection
          title={t('carsForSale')}
          viewMoreLabel={t('viewMore')}
          ads={adsByCategory.cars}
          formatPrice={formatPrice}
          formatDate={formatDate}
        />

        <AdsSection
          title={t('apartmentsVillas')}
          viewMoreLabel={t('viewMore')}
          ads={adsByCategory.properties}
          formatPrice={formatPrice}
          formatDate={formatDate}
        />

        <AdsSection
          title={t('mobilePhones')}
          viewMoreLabel={t('viewMore')}
          ads={adsByCategory.phones}
          formatPrice={formatPrice}
          formatDate={formatDate}
        />
      </div>

      {/* Footer */}
      <HomeFooter />
    </div>
  );
};

export default Home;
