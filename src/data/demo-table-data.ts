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

const newPerson = (num: number): Person => {
  const firstName = faker.person.firstName();
  const lastName = faker.person.lastName();

  return {
    id: Number(Bun.hash(`${firstName}-${lastName}-${num}`)),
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

// Cached version using Bun.file for faster reloads
export async function makeDataCached(...lens: number[]) {
  const cacheKey = lens.join("-");
  const cacheFile = Bun.file(`./cache/table-data-${cacheKey}.json`);

  try {
    if (await cacheFile.exists()) {
      return (await cacheFile.json()) as Person[];
    }
  } catch {
    // Cache file doesn't exist or is invalid, regenerate
  }

  const data = makeData(...lens);

  // Write to cache (fire and forget)
  Bun.write(cacheFile, JSON.stringify(data)).catch(() => {
    // Ignore cache write errors
  });

  return data;
}
