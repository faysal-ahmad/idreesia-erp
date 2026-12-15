import { createContext } from 'react';

import type { CardPerson } from './visitor-card';

// Lets a result card, however deep in a search result, open that person in the page's editor.
const SelectVisitorContext = createContext<(person: CardPerson) => void>(() => undefined);

export default SelectVisitorContext;
