import type { ChangeEvent, SyntheticEvent } from 'react';
import {
  ErrorMessage,
  FormCard,
  InputGroup,
  StyledInput,
  StyledSelect,
  SubmitButton,
  Title,
} from './styles';

export type FieldOption = {
  label: string;
  value: string;
};

export type FormFieldConfig = {
  name: string;
  label: string;
  type?: 'text' | 'email' | 'password' | 'select';
  placeholder?: string;
  required?: boolean;
  options?: FieldOption[];
};

type FormProps<T extends Record<string, string>> = {
  title?: string;
  fields: FormFieldConfig[];
  values: T;
  onChange: (name: keyof T, value: string) => void;
  onSubmit: (values: T) => Promise<void> | void;
  submitLabel?: string;
  submittingLabel?: string;
  isSubmitting?: boolean;
  error?: string;
};

export function Form<T extends Record<string, string>>({
  title,
  fields,
  values,
  onChange,
  onSubmit,
  submitLabel = 'Submit',
  submittingLabel = 'Saving...',
  isSubmitting = false,
  error,
}: FormProps<T>) {
  async function handleSubmit(event: SyntheticEvent<HTMLFormElement>) {
    event.preventDefault();
    await onSubmit(values);
  }

  function handleFieldChange(
    name: keyof T,
    event: ChangeEvent<HTMLInputElement | HTMLSelectElement>,
  ) {
    onChange(name, event.target.value);
  }

  return (
    <FormCard onSubmit={handleSubmit}>
      {title && <Title>{title}</Title>}

      {fields.map((field) => {
        const value = values[field.name] ?? '';

        return (
          <InputGroup key={field.name}>
            <label htmlFor={field.name}>{field.label}</label>

            {field.type === 'select' ? (
              <StyledSelect
                id={field.name}
                value={value}
                onChange={(e) => handleFieldChange(field.name as keyof T, e)}
                required={field.required}
              >
                {field.options?.map((opt) => (
                  <option key={opt.value} value={opt.value}>
                    {opt.label}
                  </option>
                ))}
              </StyledSelect>
            ) : (
              <StyledInput
                id={field.name}
                type={field.type ?? 'text'}
                value={value}
                onChange={(e) => handleFieldChange(field.name as keyof T, e)}
                placeholder={field.placeholder}
                required={field.required}
              />
            )}
          </InputGroup>
        );
      })}

      {error && <ErrorMessage>{error}</ErrorMessage>}

      <SubmitButton type="submit" disabled={isSubmitting}>
        {isSubmitting ? submittingLabel : submitLabel}
      </SubmitButton>
    </FormCard>
  );
}