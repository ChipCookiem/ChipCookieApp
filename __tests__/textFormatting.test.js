import { capitalize, formatPrice } from '@/lib/textFormatting';

describe('Text formatting unit tests', () => { 
    test("Capitalize text function - each word in a sentence is capitalized", () => {
        expect(capitalize("hello world")).toBe("Hello World");
    });

    test("Format price - number or string is formatted as a number showing exactly two decimal places", () => {
        expect(formatPrice("1.0")).toBe("1.00");
        expect(formatPrice("25")).toBe("25.00"); 
        expect(formatPrice(5.09)).toBe("5.09");
    });
})