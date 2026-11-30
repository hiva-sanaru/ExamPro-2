
export type UserRole = 'system_administrator' | 'hq_administrator' | 'examinee';

export interface User {
  id: string;
  name: string;
  employeeId: string;
  role: UserRole;
  avatarUrl: string;
  headquarters?: string;
  password?: string;
}

export type QuestionType = 'descriptive' | 'fill-in-the-blank' | 'selection';

export interface Question {
  id?: string; // Optional for new questions
  text: string;
  type: QuestionType;
  points: number;
  timeLimit?: number; // in seconds
  options?: string[]; // for selection
  modelAnswer?: string | string[]; // for grading
  gradingCriteria?: string;
  subQuestions?: Question[];
  numberOfAnswers?: number; // For descriptive questions expecting multiple answers
}

export interface Answer {
  questionId: string;
  value: string | string[];
  subAnswers?: Answer[];
}

export interface QuestionGrade {
  score: number;
  justification?: string;
}

export interface Grade {
    score: number;
    justification: string;
    reviewer: string;
    reviewerName?: string;
    questionGrades?: { [questionId: string]: QuestionGrade };
    // 授業審査の結果。筆記の採点（score/justification/questionGrades）を上書きしないよう別項目に持つ。
    lessonReviewGrades?: LessonReviewGrades;
    lessonReviewJustification?: string;
    lessonReviewer?: string;
    lessonReviewerName?: string;
}

// 授業審査の各項目は「良」「可」「否」で付ける（2026-11 人事室の要望）。
// 'Passed'（合）は2段階だったころに保存された記録で、書き換えずに「合」と表示するためだけに残す。
export type LessonReviewGradeValue = 'Good' | 'Fair' | 'Failed' | 'Passed' | 'NotSelected';

export interface LessonReviewGrades {
  [itemName: string]: LessonReviewGradeValue;
}

export interface Submission {
  id: string;
  examId: string;
  examineeId: string; // employeeId for unregistered users
  examineeName:string;
  examineeHeadquarters?: string;
  submittedAt: any; // Firestore Timestamp
  answers: Answer[];
  status: 'In Progress' | 'Submitted' | 'Grading' | 'Completed' | '本部採点中' | '人事確認中' | '合格' | '不合格' | '授業審査待ち';
  hqGrade?: Grade;
  poGrade?: Grade;
  finalScore?: number;
  finalOutcome?: 'Passed' | 'Failed';
  lessonReviewUrl?: string;
  lessonReviewDate1?: any; // Firestore Timestamp
  lessonReviewDate2?: any; // Firestore Timestamp
  lessonReviewSchoolName?: string;
  lessonReviewClassroomName?: string;
  resultCommunicated?: boolean;
  /** 本部管理者の一覧・CSV・詳細画面から非表示にする場合は true。未設定は表示扱い。 */
  hiddenFromHeadquarters?: boolean;
  lessonReviewGrades?: LessonReviewGrades;
}

export interface Exam {
  id: string;
  title: string;
  duration: number; // in minutes
  totalPoints: number;
  status: 'Draft' | 'Published' | 'Archived';
  questions: Question[];
  type: 'WrittenOnly' | 'WrittenAndInterview' | 'Standard' | 'Promotion'; // Standard and Promotion are for backwards compatibility
  lessonReviewType?: 'DateSubmission' | 'UrlSubmission';
}


export interface Headquarters {
  code: string;
  name: string;
}

export interface ExamineeInfo {
  employeeId: string;
  name: string;
  headquarters: string;
}
