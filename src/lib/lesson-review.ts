import type { Submission } from "@/lib/types";

/**
 * 提出物が授業審査の段階にあるか。
 * - 筆記合格後の「授業審査待ち」
 * - URL提出方式の動画提出
 * - 希望日時方式で本部が授業審査を送った後（ステータスは「人事確認中」に変わるが、人事室も授業審査として扱う）
 */
export function isInLessonReviewStage(submission: Submission): boolean {
  return (
    submission.status === '授業審査待ち' ||
    !!submission.lessonReviewUrl ||
    !!submission.hqGrade?.lessonReviewer
  );
}
