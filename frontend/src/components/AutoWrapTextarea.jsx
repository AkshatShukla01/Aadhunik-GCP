import React from 'react';

export default function AutoWrapTextarea({
  value,
  onChange,
  disabled,
  placeholder,
  className = '',
  rows = 1,
}) {
  return (
    <textarea
      rows={rows}
      value={value}
      onChange={onChange}
      disabled={disabled}
      placeholder={placeholder}
      onInput={(e) => {
        e.target.style.height = 'auto';
        e.target.style.height = e.target.scrollHeight + 'px';
      }}
      className={`bill-wrap-field overflow-hidden resize-none bg-transparent focus:outline-none ${className}`}
    />
  );
}
