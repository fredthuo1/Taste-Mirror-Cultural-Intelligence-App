import { FormData, ValidationErrors } from '../types';

export const validateForm = (formData: FormData): ValidationErrors => {
  const errors: ValidationErrors = {};

  // Preferences validation
  if (!formData.preferences.trim()) {
    errors.preferences = 'Please describe your cultural preferences';
  } else if (formData.preferences.trim().length < 10) {
    errors.preferences = 'Please provide more detail about your preferences (at least 10 characters)';
  } else if (formData.preferences.trim().length > 2000) {
    errors.preferences = 'Please keep your preferences under 2000 characters';
  }

  // Location validation (optional but if provided, should be reasonable)
  if (formData.location.trim() && formData.location.trim().length < 2) {
    errors.location = 'Please provide a valid location';
  }

  // Business description validation (optional but if provided, should be reasonable)
  if (formData.businessDescription.trim() && formData.businessDescription.trim().length < 5) {
    errors.businessDescription = 'Please provide more detail about the business';
  } else if (formData.businessDescription.trim().length > 1000) {
    errors.businessDescription = 'Please keep business description under 1000 characters';
  }

  return errors;
};

export const hasErrors = (errors: ValidationErrors): boolean => {
  return Object.keys(errors).length > 0;
};