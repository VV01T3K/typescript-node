import { faker } from "@faker-js/faker";

export type Person = {
  id: number;
  firstName: string;
  lastName: string;
  age: number;
  visits: number;
  progress: number;
  status: "relationship" | "complicated" | "single";
  subRows?: Person[];
};

const range = (len: number) => Array.from({ length: len }, (_, i) => i);

// Simple hash function for browser compatibility
const simpleHash = (str: string): number => {
  let hash = 0;
  for (let i = 0; i < str.length; i++) {
    const char = str.charCodeAt(i);
    hash = (hash << 5) - hash + char;
    hash = hash & hash; // Convert to 32-bit integer
  }
  return Math.abs(hash);
};

const newPerson = (num: number): Person => {
  const firstName = faker.person.firstName();
  const lastName = faker.person.lastName();

  return {
    id: simpleHash(`${firstName}-${lastName}-${num}`),
    firstName,
    lastName,
    age: faker.number.int(40),
    visits: faker.number.int(1000),
    progress: faker.number.int(100),
    status: faker.helpers.shuffle<Person["status"]>(["relationship", "complicated", "single"])[0]!,
  };
};

export function makeData(...lens: number[]) {
  const makeDataLevel = (depth = 0): Person[] => {
    const len = lens[depth]!;
    return range(len).map((index): Person => {
      return {
        ...newPerson(index),
        subRows: lens[depth + 1] ? makeDataLevel(depth + 1) : undefined,
      };
    });
  };

  return makeDataLevel();
}

// In-memory cache for browser compatibility
const dataCache = new Map<string, Person[]>();

export function makeDataCached(...lens: number[]): Person[] {
  const cacheKey = lens.join("-");

  if (dataCache.has(cacheKey)) {
    return dataCache.get(cacheKey)!;
  }

  const data = makeData(...lens);
  dataCache.set(cacheKey, data);

  return data;
}
