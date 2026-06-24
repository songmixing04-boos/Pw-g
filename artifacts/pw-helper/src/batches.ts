export interface Batch {
  id: string;
  name: string;
  url: string;
  tag: string;
}

function getTag(name: string): string {
  const u = name.toUpperCase();
  if (u.includes("NEET")) return "NEET";
  if (u.includes("JEE")) return "JEE";
  if (u.includes("FOUNDATION")) return "Foundation";
  if (u.includes("CLASS 9") || u.includes("CLASS 10") || u.includes("VIDYAPEETH")) return "Class 9-10";
  if (u.includes("PRAYAS") || u.includes("ARJUNA")) return "Foundation";
  return "Other";
}

function makeBatch(id: string, name: string): Batch {
  const encoded = encodeURIComponent(name).replace(/%20/g, "+");
  return {
    id,
    name,
    url: `https://stream.testuk.org/subjects?batchId=${id}&batchName=${encoded}`,
    tag: getTag(name),
  };
}

export const batches: Batch[] = [
  makeBatch("698adaafee5f29171102c9ca", "Yakeen NEET Hindi 2027"),
  makeBatch("698adaafee5f29171102c9cb", "Yakeen NEET 2027"),
  makeBatch("698ad3519549b300a5e1cc6a", "Arjuna JEE 2027"),
  makeBatch("6779345c20fa0756e4a7fd08", "Lakshya JEE 2027"),
  makeBatch("698ad35209494b495cfcc9c4", "Prayas 2027"),
];

export const DEFAULT_ENROLLED = ["698adaafee5f29171102c9ca"];
