import React, { useMemo, useState } from 'react';
import { Button, Input, Dropdown } from 'antd';
import { SearchOutlined, PlusOutlined, EnvironmentOutlined, AimOutlined, RightOutlined, LeftOutlined, DownOutlined } from '@ant-design/icons';
import { useNavigate } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import LanguageSwitcher from 'component/common/language-switcher/language-switcher';
import { Location } from 'api/olx.api';

const { Search } = Input;

const Header: React.FC = () => {
  const navigate = useNavigate();
  const { t } = useTranslation();
  const [selectedLocation, setSelectedLocation] = useState('lebanon');
  const [locationSearch, setLocationSearch] = useState('');
  const [dropdownOpen, setDropdownOpen] = useState(false);
  const [viewingRegion, setViewingRegion] = useState<string | null>(null);
  const regions = useMemo<Location[]>(() => ([
    {
      value: 'akkār',
      label: t('akkār'),
      subLocations: [
        { value: 'beino', label: t('beino') },
        { value: 'danke', label: t('danke') },
        { value: 'halba', label: t('halba') },
        { value: 'otherInAkkar', label: t('otherInAkkar') },
        { value: 'quobaiyat', label: t('quobaiyat') },
      ],
    },
    { value: 'aley', label: t('aley') },
    { value: 'baabda', label: t('baabda') },
    { value: 'beirut', label: t('beirut') },
    { value: 'tripoli', label: t('tripoli') },
  ]), [t]);

  const currentLocations = useMemo<Location[]>(() => {
    if (!viewingRegion) {
      return regions;
    }
    const region = regions.find(r => r.value === viewingRegion);
    return region?.subLocations || [];
  }, [regions, viewingRegion]);

  const filteredLocations = useMemo(() => currentLocations.filter(loc =>
    loc.label.toLowerCase().includes(locationSearch.toLowerCase())
  ), [currentLocations, locationSearch]);

  const handleLocationSelect = (location: string) => {
    setSelectedLocation(location);
    setDropdownOpen(false);
    setLocationSearch('');
    setViewingRegion(null);
  };

  const handleRegionClick = (region: Location) => {
    if (region.subLocations && region.subLocations.length > 0) {
      setViewingRegion(region.value);
      setLocationSearch('');
    } else {
      handleLocationSelect(region.value);
    }
  };

  const handleBackToRegions = () => {
    setViewingRegion(null);
    setLocationSearch('');
  };

  const handleUseCurrentLocation = () => {
    // In a real app, this would use the browser's geolocation API
    setSelectedLocation('lebanon');
    setDropdownOpen(false);
    setLocationSearch('');
    setViewingRegion(null);
  };

  const getSeeAllLinkText = () => {
    if (viewingRegion) {
      const region = regions.find(r => r.value === viewingRegion);
      return `${t('seeAdsInAll')} ${region?.label || ''}`;
    }
    return t('seeAdsInAllLebanon');
  };

  const handleSeeAllClick = () => {
    if (viewingRegion) {
      handleLocationSelect(viewingRegion);
    } else {
      handleLocationSelect('lebanon');
    }
  };

  const getSelectedLocationLabel = (): string => {
    // Check if it's a sub-location
    for (const region of regions) {
      if (region.subLocations) {
        const subLocation = region.subLocations.find(sl => sl.value === selectedLocation);
        if (subLocation) {
          return subLocation.label;
        }
      }
      if (region.value === selectedLocation) {
        return region.label;
      }
    }
    return t(selectedLocation);
  };

  const locationDropdownContent = (
    <div className="location-dropdown" onClick={(e) => e.stopPropagation()}>
      {viewingRegion && (
        <div className="location-back" onClick={handleBackToRegions}>
          <LeftOutlined className="location-back-icon" />
          <span>{t('back')}</span>
        </div>
      )}
      <div className="location-search-wrapper">
        <Input
          placeholder={t('searchForLocation')}
          value={locationSearch}
          onChange={(e) => setLocationSearch(e.target.value)}
          prefix={<SearchOutlined />}
          className="location-search-input"
          onClick={(e) => e.stopPropagation()}
        />
      </div>
      {!viewingRegion && (
        <div className="location-option" onClick={handleUseCurrentLocation}>
          <AimOutlined className="location-option-icon" />
          <span>{t('useCurrentLocation')}</span>
        </div>
      )}
      <div className="location-heading">{t('chooseLocation')}</div>
      <div className="location-all-link" onClick={handleSeeAllClick}>
        {getSeeAllLinkText()}
      </div>
      <div className="location-list">
        {filteredLocations.length > 0 ? (
          filteredLocations.map((location) => (
            <div
              key={location.value}
              className="location-item"
              onClick={() => {
                if (viewingRegion) {
                  handleLocationSelect(location.value);
                } else {
                  handleRegionClick(location);
                }
              }}
            >
              <span>{location.label}</span>
              {!viewingRegion && location.subLocations && location.subLocations.length > 0 && (
                <RightOutlined className="location-arrow" />
              )}
            </div>
          ))
        ) : (
          <div className="location-empty">{t('noAdsFound')}</div>
        )}
      </div>
    </div>
  );

  return (
    <header className="olx-header">
      {/* Logo Row - On its own row */}
      <div className="header-logo-row">
        <div className="header-logo" onClick={() => navigate('/')}>
          <svg fill="none" xmlns="http://www.w3.org/2000/svg" viewBox="0 0 106 56" className="olx-logo" aria-label="OLX Logo">
            <path d="M25.12 0A25.1 25.1 0 0 0 0 25.08c0 13.84 11.28 25.08 25.15 25.08s25.12-11.21 25.12-25.08A25.12 25.12 0 0 0 25.12 0m.03 32.68a7.58 7.58 0 0 1-7.62-7.6c0-4.22 3.4-7.6 7.62-7.6a7.58 7.58 0 0 1 7.61 7.6 7.58 7.58 0 0 1-7.61 7.6m42.4-25.81A7.23 7.23 0 0 0 60.32 0a7.21 7.21 0 0 0-7.21 6.8h-.02v36.13a7.23 7.23 0 0 0 14.47 0l-.01-.34h.01V6.87h-.02zm36.6 31.2l-5.81-5.81 4.79-4.78a7.2 7.2 0 0 0 2.87-5.75 7.23 7.23 0 0 0-7.24-7.23 7.22 7.22 0 0 0-5.63 2.7l-4.94 4.93-4.84-4.83a7.22 7.22 0 0 0-5.8-2.93c-4 0-7.25 3.24-7.25 7.23a7.2 7.2 0 0 0 2.64 5.57l5.1 5.09-4.6 4.6a7.21 7.21 0 0 0-3.14 5.94 7.23 7.23 0 0 0 7.24 7.23 7.2 7.2 0 0 0 4.86-1.89h.03l5.76-5.74 4.55 4.54a7.24 7.24 0 0 0 6.02 3.22c4 0 7.24-3.24 7.24-7.23a7.2 7.2 0 0 0-1.85-4.81v-.05z" fill="#000"></path>
          </svg>
        </div>
      </div>

      {/* Search Row - Location, Search, Actions */}
      <div className="header-search-row">
        <div className="header-container">
          {/* Location Selector */}
          <Dropdown
            dropdownRender={() => locationDropdownContent}
            trigger={['click']}
            open={dropdownOpen}
            onOpenChange={setDropdownOpen}
            placement="bottomLeft"
            overlayClassName="location-dropdown-overlay"
            overlayStyle={{ width: '20vw', minWidth: '20vw' }}
          >
            <div className={`location-selector ${dropdownOpen ? 'dropdown-open' : ''}`}>
              <EnvironmentOutlined className="location-icon" />
              <span className="location-text">{getSelectedLocationLabel()}</span>
              <DownOutlined className="location-arrow-icon" />
            </div>
          </Dropdown>

          {/* Search Bar */}
          <div className="search-container">
            <Search
              placeholder={t('searchPlaceholder')}
              size="large"
              enterButton={
                <Button
                  type="primary"
                  icon={<SearchOutlined />}
                  size="large"
                  aria-label={t('search')}
                />
              }
              className="search-input"
            />
          </div>

          {/* Right Actions */}
          <div className="header-actions">
            <LanguageSwitcher />
            <Button size="large" className="login-button">
              {t('Login')}
            </Button>
            <Button
              size="large"
              icon={<PlusOutlined />}
              className="sell-button"
              onClick={() => navigate('/post-ad')}
            >
              {t('sell')}
            </Button>
          </div>
        </div>
      </div>
    </header>
  );
};

export default Header;

