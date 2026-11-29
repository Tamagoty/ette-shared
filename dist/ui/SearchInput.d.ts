import React from 'react';
export interface SearchInputProps extends Omit<React.InputHTMLAttributes<HTMLInputElement>, 'onChange'> {
    value: string;
    onChange: (value: string) => void;
    isLoading?: boolean;
    loading?: boolean;
    selectOnFocus?: boolean;
}
export declare const SearchInput: React.ForwardRefExoticComponent<SearchInputProps & React.RefAttributes<HTMLInputElement>>;
export default SearchInput;
//# sourceMappingURL=SearchInput.d.ts.map