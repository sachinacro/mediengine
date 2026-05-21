// src/components/certificates/certificateTypes.js
export const CERTIFICATE_TYPES = [
  "fitness","preoperative_fitness","leave","fit_to_resume",
  "hospitalization","vaccination","maternity","illness",
  "travel","insurance","surgical","covid_fit"
];

export const REQUIRED_FIELDS = {
  fitness: ["examDate","height","weight","bp","pulse","purpose","village","po","ps","district","state","pin","fatherName"],
  leave: ["fromDate","toDate","restDays","diagnosis","place","idProofNo","fatherName"],
  // … add the rest exactly as you had in handleGenerate
};