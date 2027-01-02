import React, { useEffect, useRef, useState } from 'react';
import { Input, Space, type InputRef } from 'antd';

const TYPING_PAUSE_MS = 300;

interface SearchBoxProps {
  /** What the list is searched for now. */
  value: string;
  loading: boolean;
  /** What can be searched for. */
  placeholder: string;
  onSearch(value: string): void;
  /** Gets the input, such as to put a mask on it. Has to stay the same function. */
  inputRef?: (input: InputRef | null) => void;
}

/** The search box above a list. Searches while typing, after a short pause. */
const SearchBox = ({ value, loading, placeholder, onSearch, inputRef }: SearchBoxProps) => {
  const [text, setText] = useState(value);
  const searchedFor = useRef(value);
  const timer = useRef<ReturnType<typeof setTimeout> | undefined>(undefined);

  // Changed from elsewhere, such as by going back. What was typed here isn't overwritten.
  useEffect(() => {
    if (value === searchedFor.current) return;
    clearTimeout(timer.current);
    searchedFor.current = value;
    setText(value);
  }, [value]);

  useEffect(() => () => clearTimeout(timer.current), []);

  const search = (typed: string) => {
    clearTimeout(timer.current);
    const next = typed.trim();
    if (next === searchedFor.current) return;
    searchedFor.current = next;
    onSearch(next);
  };

  return (
    <Space size={8}>
      <span>Search:</span>
      <Input.Search
        ref={inputRef}
        aria-label="Search"
        allowClear
        dir="auto"
        placeholder={placeholder}
        style={{ width: 460 }}
        value={text}
        loading={loading}
        onChange={event => {
          const typed = event.target.value;
          setText(typed);
          clearTimeout(timer.current);
          timer.current = setTimeout(() => search(typed), TYPING_PAUSE_MS);
        }}
        // Enter, the button or clearing doesn't wait.
        onSearch={search}
      />
    </Space>
  );
};

export default SearchBox;
