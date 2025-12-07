import axios from 'axios';
import { Category, CategoryFieldsResponse } from 'types/adTypes';

const OLX_BASE_URL = 'https://www.olx.com.lb/api';

export interface Location {
  value: string;
  label: string;
  subLocations?: Location[];
}

export const fetchCategories = async (): Promise<Category[]> => {
  try {
    const response = await axios.get(`${OLX_BASE_URL}/categories`);
    return response.data.data || response.data;
  } catch (error) {
    console.error('Error fetching categories:', error);
    throw error;
  }
};

export const fetchCategoryFields = async (
  categorySlugs: string | string[],
): Promise<CategoryFieldsResponse> => {
  try {
    const slugs = Array.isArray(categorySlugs) ? categorySlugs.join(',') : categorySlugs;
    const response = await axios.get(`${OLX_BASE_URL}/categoryFields`, {
      params: {
        categorySlugs: slugs,
        includeChildCategories: true,
        splitByCategoryIDs: true,
        flatChoices: true,
        groupChoicesBySection: true,
        flat: true,
      },
    });
    return response.data.data || response.data;
  } catch (error) {
    console.error('Error fetching category fields:', error);
    throw error;
  }
};

