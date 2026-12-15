import { describe, expect, it } from 'vitest';

import {
  extractIdCardFields,
  parseCardDate,
  parseIdentityNumber,
  type OcrTextLine,
} from './id-card-fields';

const line = (
  text: string,
  x: number,
  y: number,
  width = 150,
  height = 28
): OcrTextLine => ({ text, x, y, width, height, confidence: 0.99 });

// Lines as read off an aligned (1000 x 631) smart CNIC; positions follow the real layout, the
// details are made up.
const smartCardLines = (relation = 'Father Name'): OcrTextLine[] => [
  line('PAKISTAN', 237, 42, 245, 42),
  line('National Identity Card', 505, 50, 300, 30),
  line('ISLAMIC REPUBLIC OF PAKISTAN', 237, 95, 240, 20),
  line('Name', 277, 130, 65, 22),
  line('Ahmed Raza Khan', 287, 152, 180, 34),
  line('Under 18 until 15.01.2030', 15, 210, 35, 255),
  line(relation, 274, 260, 140, 22),
  line('Bilal Ahmed Khan', 284, 275, 178, 34),
  line('Gender', 271, 380, 85, 26),
  line('Country of Stay', 372, 378, 165, 26),
  line('M', 278, 412, 35, 32),
  line('Pakistan', 380, 405, 108, 38),
  line('Identity Number', 268, 462, 180, 25),
  line('Date of Birth', 513, 460, 140, 25),
  line('12345-1234567-1', 283, 490, 203, 34),
  line('15.01.2012', 525, 487, 135, 36),
  line('Date of Issue', 268, 538, 145, 24),
  line('Date of Expiry', 514, 536, 150, 25),
  line('09.08.2023', 282, 565, 135, 30),
  line('09.08.2033', 525, 563, 135, 32),
  line("Holder's Signature", 730, 590, 200, 25),
];

describe('extractIdCardFields', () => {
  it('reads every field of a smart CNIC', () => {
    expect(extractIdCardFields(smartCardLines())).toEqual({
      identityNumber: '12345-1234567-1',
      name: 'Ahmed Raza Khan',
      fatherName: 'Bilal Ahmed Khan',
      husbandName: null,
      gender: 'M',
      dateOfBirth: '2012-01-15',
      dateOfIssue: '2023-08-09',
      dateOfExpiry: '2033-08-09',
    });
  });

  it('reads a husband name instead of a father name', () => {
    const fields = extractIdCardFields(smartCardLines('Husband Name'));
    expect(fields.husbandName).toBe('Bilal Ahmed Khan');
    expect(fields.fatherName).toBeNull();
    expect(fields.name).toBe('Ahmed Raza Khan');
  });

  it('works whatever order the lines come in', () => {
    const lines = smartCardLines().reverse();
    expect(extractIdCardFields(lines).name).toBe('Ahmed Raza Khan');
    expect(extractIdCardFields(lines).dateOfExpiry).toBe('2033-08-09');
  });

  it('reads a value printed on the label line', () => {
    const fields = extractIdCardFields([
      line('Name: Ahmed Raza Khan', 100, 100, 300),
      line('Father Name: Bilal Khan', 100, 150, 300),
    ]);
    expect(fields.name).toBe('Ahmed Raza Khan');
    expect(fields.fatherName).toBe('Bilal Khan');
  });

  it('does not take a value that is far below the label', () => {
    const fields = extractIdCardFields([
      line('Name', 277, 130, 65, 22),
      line('Ahmed Raza Khan', 287, 260, 180, 34),
    ]);
    expect(fields.name).toBeNull();
  });

  it('does not take a value from another column', () => {
    const fields = extractIdCardFields([
      line('Gender', 271, 380, 85, 26),
      line('Pakistan', 380, 405, 108, 38),
    ]);
    expect(fields.gender).toBeNull();
  });

  it('does not take another label as a value', () => {
    const fields = extractIdCardFields([
      line('Name', 277, 130, 65, 22),
      line('Father Name', 274, 160, 140, 22),
    ]);
    expect(fields.name).toBeNull();
  });

  it('finds the identity number without its label', () => {
    const fields = extractIdCardFields([line('12345 1234567 1', 283, 490)]);
    expect(fields.identityNumber).toBe('12345-1234567-1');
  });

  it('returns nulls when nothing is recognised', () => {
    expect(extractIdCardFields([line('PAKISTAN', 237, 42)])).toEqual({
      identityNumber: null,
      name: null,
      fatherName: null,
      husbandName: null,
      gender: null,
      dateOfBirth: null,
      dateOfIssue: null,
      dateOfExpiry: null,
    });
  });

  // As read off a photo of a card on a phone, tilted, before levelling: the boxes are tall, so a
  // value's box starts above its label's middle, and some labels are misread.
  it('reads a tilted photo with tall boxes and misread labels', () => {
    const fields = extractIdCardFields([
      line('Name', 386, 335, 80, 44),
      line('Abdul areem', 382, 352, 222, 89),
      line('Father Name', 360, 461, 168, 61),
      line('Faal Ahmad', 363, 483, 211, 82),
      line('Gender', 346, 597, 94, 42),
      line('Country f Stay', 446, 605, 192, 68),
      line('M', 353, 634, 40, 39),
      line('Pakistan', 454, 642, 122, 59),
      line('identity Number', 325, 674, 209, 72),
      line('36302-0592680-5', 331, 705, 242, 83),
      line('Date of fissue', 315, 751, 170, 68),
      line('09.08.2023', 325, 786, 157, 64),
    ]);
    expect(fields.name).toBe('Abdul areem');
    expect(fields.fatherName).toBe('Faal Ahmad');
    expect(fields.gender).toBe('M');
    expect(fields.identityNumber).toBe('36302-0592680-5');
    expect(fields.dateOfIssue).toBe('2023-08-09');
  });

  it('does not take a misread label as a value', () => {
    const fields = extractIdCardFields([
      line('Gender', 271, 380, 85, 26),
      line('Country f Stay', 280, 400, 165, 26),
    ]);
    expect(fields.gender).toBeNull();
  });

  it('only matches short labels exactly', () => {
    // "Nane" is one letter from "Name", but a short value could pass for it too.
    expect(
      extractIdCardFields([line('Nane', 277, 130, 65, 22), line('Ali Khan', 287, 152, 180, 34)])
        .name
    ).toBeNull();
  });

  it('drops OCR noise around a name', () => {
    const fields = extractIdCardFields([
      line('Name', 277, 130, 65, 22),
      line('|Ahmed Raza Khan_', 287, 152, 180, 34),
    ]);
    expect(fields.name).toBe('Ahmed Raza Khan');
  });
});

describe('parseIdentityNumber', () => {
  it.each([
    ['12345-1234567-1', '12345-1234567-1'],
    ['12345 - 1234567 - 1', '12345-1234567-1'],
    ['1234512345671', '12345-1234567-1'],
    ['12345–1234567–1', '12345-1234567-1'],
  ])('reads %s', (text, expected) => {
    expect(parseIdentityNumber(text)).toBe(expected);
  });

  it.each(['12345-123456-1', '123456-1234567-1', '12345-1234567-12', 'abc', ''])(
    'rejects %s',
    text => {
      expect(parseIdentityNumber(text)).toBeNull();
    }
  );
});

describe('parseCardDate', () => {
  it.each([
    ['31.07.2006', '2006-07-31'],
    ['1.2.1990', '1990-02-01'],
    ['29-02-2024', '2024-02-29'],
    ['05/06/2020', '2020-06-05'],
  ])('reads %s', (text, expected) => {
    expect(parseCardDate(text)).toBe(expected);
  });

  it.each(['31.02.2020', '13.13.2020', '2020-01-01', '12.03.90', null])(
    'rejects %s',
    text => {
      expect(parseCardDate(text)).toBeNull();
    }
  );
});
