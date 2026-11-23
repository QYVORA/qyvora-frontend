/**
 * researchersData.ts
 *
 * Former technical-team registry. No active public researcher records are currently published.
 */

export interface Researcher {
  id: string;
  name: string;
  role: string;
  bio: string;
  image: string;
  width: number;
  height: number;
}

export const researchersData: Researcher[] = [];

export default researchersData;
