import { CategoryDef } from '../types/finance';

export const CATEGORIES: CategoryDef[] = [
  // Expense categories
  { id: 'food', type: 'expense', labelFa: 'غذا و کافه', labelEn: 'Dining & Coffee', iconName: 'utensils', color: '#ea580c' },
  { id: 'groceries', type: 'expense', labelFa: 'سوپرمارکت و خرید', labelEn: 'Groceries', iconName: 'shopping-bag', color: '#16a34a' },
  { id: 'transport', type: 'expense', labelFa: 'حمل‌ونقل و سوخت', labelEn: 'Transport & Fuel', iconName: 'car', color: '#2563eb' },
  { id: 'bills', type: 'expense', labelFa: 'قبوض و اینترنت', labelEn: 'Bills & Telecom', iconName: 'receipt', color: '#0891b2' },
  { id: 'housing', type: 'expense', labelFa: 'اجاره و خانه', labelEn: 'Housing & Home', iconName: 'home', color: '#7c3aed' },
  { id: 'shopping', type: 'expense', labelFa: 'خرید و پوشاک', labelEn: 'Shopping', iconName: 'tag', color: '#db2777' },
  { id: 'health', type: 'expense', labelFa: 'درمان و سلامت', labelEn: 'Health & Care', iconName: 'heart-pulse', color: '#dc2626' },
  { id: 'entertainment', type: 'expense', labelFa: 'تفریح و سفر', labelEn: 'Leisure & Travel', iconName: 'sparkles', color: '#d97706' },
  { id: 'education', type: 'expense', labelFa: 'آموزش و کتاب', labelEn: 'Education', iconName: 'book-open', color: '#4f46e5' },
  { id: 'installment', type: 'expense', labelFa: 'قسط و تعهد', labelEn: 'Installment', iconName: 'calendar-clock', color: '#0f766e' },
  { id: 'other_exp', type: 'expense', labelFa: 'سایر هزینه‌ها', labelEn: 'Other Expense', iconName: 'circle-dot', color: '#64748b' },

  // Income categories
  { id: 'salary', type: 'income', labelFa: 'حقوق و دستمزد', labelEn: 'Salary', iconName: 'briefcase', color: '#16a34a' },
  { id: 'freelance', type: 'income', labelFa: 'پروژه و فریلنس', labelEn: 'Freelance', iconName: 'laptop', color: '#0d9488' },
  { id: 'investment', type: 'income', labelFa: 'سود و سرمایه‌گذاری', labelEn: 'Investment', iconName: 'trending-up', color: '#2563eb' },
  { id: 'gift', type: 'income', labelFa: 'هدیه و برگشتی', labelEn: 'Gift & Refund', iconName: 'gift', color: '#9333ea' },
  { id: 'other_inc', type: 'income', labelFa: 'سایر درآمدها', labelEn: 'Other Income', iconName: 'coins', color: '#059669' },

  // Transfer
  { id: 'transfer', type: 'transfer', labelFa: 'انتقال بین حساب', labelEn: 'Account Transfer', iconName: 'arrow-left-right', color: '#0284c7' },
];

export function getCategoryById(id: string): CategoryDef {
  return (
    CATEGORIES.find((c) => c.id === id) ||
    CATEGORIES[CATEGORIES.length - 1]
  );
}
