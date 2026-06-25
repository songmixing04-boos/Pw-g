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
  if (u.includes("CLASS 9") || u.includes("CLASS 10") || u.includes("10TH") || u.includes("UDAAN") || u.includes("VIDYAPEETH")) return "Class 9-10";
  if (u.includes("PRAYAS") || u.includes("ARJUNA") || u.includes("PARISHRAM") || u.includes("LAKSHYA")) return "Foundation";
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
  /* ── NEET ─────────────────────────────────────────── */
  makeBatch("698adaafee5f29171102c9ca", "Yakeen NEET Hindi 2027"),
  makeBatch("698adaafee5f29171102c9cb", "Yakeen NEET 2027"),
  makeBatch("69897f0a4c12aeb013d4ea52", "Yakeen 2027"),
  makeBatch("698ec4d979fb4aa23c1fd2c3", "Yakeen 2.0 2027"),
  makeBatch("698ecf6979fb4aa23c1ff5c4", "Yakeen NEET 5.0 2027"),
  makeBatch("698ecf6a3313bf70c746a136", "Yakeen Neet 6.0 2027"),
  makeBatch("69a2a62d288eacb9d963cc20", "Yakeen NEET Pro 2027+ Tablet"),
  makeBatch("69d501c37a5aaae35bbada78", "Yakeen Power Batch NEET 2.0 2027 (N1321MB26)"),
  makeBatch("69a079efc4fd081be69280f1", "NEET Crash Course 2027"),
  makeBatch("698c4bf6fae23c92a03de12a", "Arjuna NEET 4.0 2027"),
  makeBatch("698aec9d9549b300a5e25d84", "Lakshya NEET 3.0 2027"),
  makeBatch("698c698333ffe6ac5d8d7ad4", "Arjuna NEET in English 2027"),

  /* ── JEE ──────────────────────────────────────────── */
  makeBatch("698ad3519549b300a5e1cc6a", "Arjuna JEE 2027"),
  makeBatch("6779345c20fa0756e4a7fd08", "Lakshya JEE 2027"),
  makeBatch("69a079eea01a602e8bc61b76", "JEE Crash Course 2027"),
  makeBatch("69a079ef363024f2305e51fa", "11th JEE Crash Course 2027"),
  makeBatch("69919d482aae2c4e365acc7e", "Arjuna JEE 4.0 2027"),
  makeBatch("6994351acb3c3eb967dd60f5", "Prayas JEE 3.0 2027"),
  makeBatch("6994351a00ac8b885c6d88b2", "Lakshya JEE 3.0 2027"),

  /* ── Foundation / 12th ────────────────────────────── */
  makeBatch("698ad35209494b495cfcc9c4", "Prayas 2027"),
  makeBatch("697cddabf050baa08837223e", "PARISHRAM 2027 (Class 12th)"),
  makeBatch("699434fec65e76221aadce0a", "PARISHRAM 2.0 2027 (Class 12th)"),
  makeBatch("699434fece7081d92f269da3", "PARISHRAM 3.0 2027 (Class 12th)"),
  makeBatch("6a13dcf91c3d761db3f696ca", "Parishram Reloaded MP 2027 English Medium Class 12th"),
  makeBatch("6a1d5d36c7e8fb0461d67cfa", "Parishram Reloaded MP 2027 (हिंदी माध्यम) Class 12th"),
  makeBatch("67a369a90af17d7290ede6bf", "Parishram 2027 Class 12th Commerce"),
  makeBatch("6a0ec037df90695e78a5a813", "CA Foundation Sampurna Infinity Jan 2027"),
  makeBatch("6a0ec037c86c1f2f92b3c0d5", "CA Foundation Sampurna Jan 2027"),

  /* ── Class 9-10 / Board ───────────────────────────── */
  makeBatch("6958da951f4f3345aa9cbc35", "Udaan Bihar Board 2027 (हिंदी माध्यम) Class 10th"),

  /* ── Other ────────────────────────────────────────── */
  makeBatch("6991a811f6459274cfe8b6dd", "PRAVESH CUET HUMANITIES 2027"),
  makeBatch("69e8a6685cfe426b5d8aa77c", "Pratibha Reloaded Bihar Board 2027"),
  makeBatch("698f817b8240e80bcdc84ab6", "Pratibha (प्रतिभा) Bihar Board 12th Arts (Hindi Medium) 2027"),
  makeBatch("6a2fd30e115a21d72d83c80d", "NIRMAAN GATE 2029 - Mechanical (Without Books)"),
  makeBatch("6a08674ad4126f136d034ada", "NIRMAAN GATE 2029 - Mechanical (With Basics & AI Fundamentals) without Books"),
  makeBatch("6a2d0bf848acfe9bccb3ad4f", "NIRMAAN GATE 2029 - Mechanical (With Books)"),
  makeBatch("6a2fd3a29d0e7adb743ccdef", "NIRMAAN GATE 2029 - Electrical (Without Books)"),
  makeBatch("6a08674a57b4596c2f3ec947", "NIRMAAN GATE 2029 - Electrical (With Basics & AI Fundamentals) without Books"),
  makeBatch("6a2fd40dbe95168c6fcbfae3", "NIRMAAN GATE 2029 - Electronics (Without Books)"),
  makeBatch("6a08674a361a93c9edaab209", "NIRMAAN GATE 2029 - Electronics (With Basics & AI Fundamentals) without Books"),
  makeBatch("6a2fd2b0b6892bdb4c5083f0", "NIRMAAN GATE 2029 - Civil (Without Books)"),
  makeBatch("6a2fd19bbe95168c6fcbe9fa", "NIRMAAN GATE 2029 - Computer Science & IT (Without Books)"),
  makeBatch("6a08674980a90a661713ca16", "NIRMAAN GATE 2029 - Civil (With Basics & AI Fundamentals) without Books"),
  makeBatch("6a2d0753e60d8de1b389ec53", "NIRMAAN GATE 2029 - Civil (With Books)"),
];

export const DEFAULT_ENROLLED = ["698adaafee5f29171102c9ca"];
