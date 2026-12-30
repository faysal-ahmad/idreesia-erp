import {
  CorrespondencePeople,
  type CorrespondencePersonDocument,
} from 'meteor/idreesia-common/server/collections/correspondence';
import { escapeRegExp } from 'meteor/idreesia-common/utilities/lodash';
import { toMobileSearchDigits } from 'meteor/idreesia-common/utilities/mobile-number';

import { toPage, type PageInput } from './internal';

/** Part of a CNIC, with or without its dashes; null for anything else. */
const cnicPattern = (text: string) => {
  const digits = text.replace(/[\s-]/g, '');
  return /^\d{4,13}$/.test(digits) ? { $regex: digits.split('').join('-?') } : null;
};

/** The people whose name, phone number or CNIC has the text, however a number is typed. */
export const personMatches = (text: string) => {
  const digits = toMobileSearchDigits(text);
  const cnicNumber = cnicPattern(text);
  return {
    $or: [
      { name: { $regex: escapeRegExp(text), $options: 'i' } },
      ...(digits
        ? [{ mobileNumber: { $regex: digits } }, { landlineDigits: { $regex: digits } }]
        : []),
      ...(cnicNumber ? [{ cnicNumber }] : []),
    ],
  };
};

/** Everyone, or those who match the text, by name. */
export async function searchPeople({
  searchText,
  ...page
}: PageInput & { searchText?: string | null }) {
  const text = searchText?.trim();
  const selector = text ? personMatches(text) : {};
  const { skip, limit } = toPage(page);
  const [data, totalResults] = await Promise.all([
    // Directly, as the order has to ignore upper and lower case.
    CorrespondencePeople.rawCollection()
      .find(selector)
      .collation({ locale: 'en', strength: 2 })
      .sort({ name: 1, _id: 1 })
      .skip(skip)
      .limit(limit)
      .toArray(),
    CorrespondencePeople.find(selector).countAsync(),
  ]);
  return { data: data as unknown as CorrespondencePersonDocument[], totalResults };
}
