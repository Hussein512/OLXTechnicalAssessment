import { Button } from 'antd';
import { useTranslation } from 'react-i18next';
import arabicIcon from 'assets/iconLanguageAR.svg';
import englishIcon from 'assets/iconLanguageEN.svg';

function LanguageSwitcher() {
  const { i18n } = useTranslation();
  const currentLang = i18n.language?.startsWith('ar') ? 'ar' : 'en';
  const nextLang = currentLang === 'ar' ? 'en' : 'ar';

  const handleToggle = () => {
    i18n.changeLanguage(nextLang);
  };

  return (
    <div className="language-toggle">
      <Button type="text" size="large" className="lang-btn" onClick={handleToggle}>
        <img src={nextLang === 'ar' ? arabicIcon : englishIcon} alt="Language" />
      </Button>
    </div>
  );
}

export default LanguageSwitcher;
