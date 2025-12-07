import React, { useCallback, useEffect, useMemo, useRef, useState, useId } from 'react';
import { Button } from 'antd';
import { DownOutlined } from '@ant-design/icons';
import { useTranslation } from 'react-i18next';
import { Category } from 'types/adTypes';

interface CategoryNavigationProps {
  categories: Category[];
  topCategories: Category[];
}

const CategoryNavigation: React.FC<CategoryNavigationProps> = ({
  categories,
  topCategories,
}) => {
  const { t, i18n } = useTranslation();
  const [isOpen, setIsOpen] = useState(false);
  const navRef = useRef<HTMLDivElement | null>(null);
  const isOpenRef = useRef(false);
  const menuId = useId();

  const getParentId = (category: Category & { parent_id?: number; parent?: { id?: number } }) =>
    category.parentId ?? category.parent_id ?? category.parent?.id ?? null;

  const getPriority = (category: Category & { displayPriority?: number; display_priority?: number }) =>
    category.displayPriority ?? category.display_priority ?? Number.MAX_SAFE_INTEGER;

  const sortByPriority = <T extends Category>(list: T[]) =>
    [...list].sort((a, b) => {
      const diff = getPriority(a) - getPriority(b);
      if (diff !== 0) return diff;
      return a.name.localeCompare(b.name);
    });

  const getChildrenForParent = (
    parentId: number,
    list: Category[],
    predefinedChildren?: Category[],
  ) => {
    const directChildren = list.filter((child) => getParentId(child) === parentId);
    const merged = [...(predefinedChildren || []), ...directChildren];

    const uniqueById = new Map<number, Category>();
    merged.forEach((child) => {
      if (!uniqueById.has(child.id)) uniqueById.set(child.id, child);
    });
    return sortByPriority(Array.from(uniqueById.values()));
  };

  const topLevelCategories = useMemo(
    () => sortByPriority(categories.filter((cat) => !getParentId(cat))),
    [categories],
  );

  const groupedCategories = useMemo(
    () =>
      topLevelCategories.map((parent) => ({
        ...parent,
        children: getChildrenForParent(parent.id, categories, parent.children),
      })),
    [categories, topLevelCategories],
  );

  const columnizedCategories = useMemo(() => {
    const columns: typeof groupedCategories[] = [];
    const CHUNK_SIZE = 3;
    for (let i = 0; i < groupedCategories.length; i += CHUNK_SIZE) {
      columns.push(groupedCategories.slice(i, i + CHUNK_SIZE));
    }
    return columns;
  }, [groupedCategories]);

  const displayedTopCategories = useMemo(() => {
    if (topCategories.length) return topCategories;
    return topLevelCategories.slice(0, 8);
  }, [topCategories, topLevelCategories]);

  const isArabic = useMemo(() => {
    const lang =
      i18n?.resolvedLanguage ||
      i18n?.language ||
      (typeof navigator !== 'undefined' ? navigator.language : 'en');
    return lang?.toLowerCase().startsWith('ar');
  }, [i18n?.language, i18n?.resolvedLanguage]);

  const getDisplayName = useCallback(
    (category: Category) => (isArabic ? category.name_l1 || category.name : category.name),
    [isArabic],
  );

  const toggleMenu = useCallback(() => setIsOpen((prev) => !prev), []);
  const openMenu = useCallback(() => setIsOpen(true), []);
  const closeMenu = useCallback(() => setIsOpen(false), []);

  useEffect(() => {
    isOpenRef.current = isOpen;
  }, [isOpen]);

  useEffect(() => {
    const handlePointerDown = (event: MouseEvent) => {
      if (!isOpenRef.current || !navRef.current) return;
      if (!navRef.current.contains(event.target as Node)) {
        closeMenu();
      }
    };

    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        closeMenu();
      }
    };

    document.addEventListener('mousedown', handlePointerDown);
    document.addEventListener('keydown', handleKeyDown);

    return () => {
      document.removeEventListener('mousedown', handlePointerDown);
      document.removeEventListener('keydown', handleKeyDown);
    };
  }, [closeMenu]);

  const handleToggleKeyDown = useCallback(
    (event: React.KeyboardEvent<HTMLButtonElement>) => {
      if (event.key === 'Escape') {
        closeMenu();
        return;
      }
      if (event.key === 'ArrowDown') {
        event.preventDefault();
        openMenu();
      }
    },
    [closeMenu, openMenu],
  );

  if (!categories.length) {
    return null;
  }

  return (
    <div className={`category-nav ${isOpen ? 'open' : ''}`} ref={navRef}>
      <div className="category-nav-container">
        <Button
          type="text"
          className="category-nav-item all-categories"
          onClick={toggleMenu}
          onKeyDown={handleToggleKeyDown}
          aria-expanded={isOpen}
          aria-haspopup="true"
          aria-controls={menuId}
        >
          {t('allCategories')}
          <DownOutlined className={`toggle-icon ${isOpen ? 'open' : ''}`} />
        </Button>
        {displayedTopCategories.map((category) => (
          <Button key={category.id} type="text" className="category-nav-item">
            {getDisplayName(category)}
          </Button>
        ))}
      </div>

      {isOpen && groupedCategories.length > 0 && (
        <div className="category-mega-menu" role="menu" id={menuId}>
          <div className="category-mega-menu-content">
            {columnizedCategories.map((column, colIdx) => (
              <div className="category-column-group" key={colIdx}>
                {column.map((parent) => (
                  <div className="category-column" key={parent.id}>
                    <div className="category-column-title">{getDisplayName(parent)}</div>
                    {parent.children && parent.children.length > 0 && (
                      <ul className="category-column-list">
                        {parent.children.map((child) => (
                          <li className="category-column-item" key={child.id} role="menuitem">
                            {getDisplayName(child)}
                          </li>
                        ))}
                      </ul>
                    )}
                  </div>
                ))}
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
};

export default CategoryNavigation;

