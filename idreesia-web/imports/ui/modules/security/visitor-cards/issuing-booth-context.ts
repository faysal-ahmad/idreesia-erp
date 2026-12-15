import { createContext } from 'react';

/**
 * The id of the booth whose page is open, which every card issued there records and takes its
 * number from. Null outside the booth pages, where no cards are issued.
 */
const IssuingBoothContext = createContext<string | null>(null);

export default IssuingBoothContext;
