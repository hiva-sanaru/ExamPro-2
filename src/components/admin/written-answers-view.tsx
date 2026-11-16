"use client";

import type { Answer, Exam, Grade, Submission } from "@/lib/types";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Label } from "@/components/ui/label";
import { CheckCircle, User as UserIcon } from "lucide-react";

interface WrittenAnswersViewProps {
  exam: Exam;
  submission: Submission;
}

const answerToLines = (answer?: Answer): string[] => {
  if (!answer || !answer.value) return [];
  const values = Array.isArray(answer.value) ? answer.value : [answer.value];
  return values.filter((v): v is string => typeof v === "string" && v.trim() !== "");
};

const modelAnswerText = (modelAnswer?: string | string[]) =>
  (Array.isArray(modelAnswer) ? modelAnswer.join(", ") : modelAnswer) || "－";

/**
 * 授業審査へ進んだ後も、筆記試験の答案と採点結果を読み取り専用で表示する。
 * 人事室の採点を優先し、無ければ本部の採点を表示する。
 */
export function WrittenAnswersView({ exam, submission }: WrittenAnswersViewProps) {
  const grade: Grade | undefined = submission.poGrade?.questionGrades
    ? submission.poGrade
    : submission.hqGrade?.questionGrades
      ? submission.hqGrade
      : undefined;
  const gradeSource = !grade ? undefined : grade === submission.poGrade ? "人事室" : "本部";
  const totalScore = submission.finalScore ?? grade?.score;

  return (
    <Card>
      <CardHeader>
        <CardTitle className="font-headline">筆記試験の答案</CardTitle>
        <CardDescription>
          閲覧専用です。フィードバックの確認にお使いください。
          {gradeSource && `（各問の点数は${gradeSource}の採点）`}
        </CardDescription>
      </CardHeader>
      <CardContent className="space-y-6">
        <div className="flex justify-between items-center text-xl font-bold">
          <span>筆記スコア:</span>
          <span>{totalScore ?? "－"} / {exam.totalPoints}</span>
        </div>

        {(submission.hqGrade?.justification || submission.poGrade?.justification) && (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {submission.hqGrade?.justification && (
              <div className="space-y-1">
                <Label>本部の特記事項</Label>
                <p className="text-sm p-2 bg-muted rounded-md whitespace-pre-wrap">{submission.hqGrade.justification}</p>
              </div>
            )}
            {submission.poGrade?.justification && (
              <div className="space-y-1">
                <Label>人事室の特記事項</Label>
                <p className="text-sm p-2 bg-muted rounded-md whitespace-pre-wrap">{submission.poGrade.justification}</p>
              </div>
            )}
          </div>
        )}

        {(exam.questions ?? []).map((question, index) => {
          const mainAnswer = submission.answers.find(a => a.questionId === question.id);
          const questionGrade = question.id ? grade?.questionGrades?.[question.id] : undefined;
          const maxPoints = question.subQuestions?.length
            ? question.subQuestions.reduce((acc, sub) => acc + (sub.points || 0), 0)
            : question.points;

          return (
            <Card key={question.id ?? index} className="overflow-hidden">
              <CardHeader className="bg-primary/5 p-4 border-b">
                <CardTitle className="text-base font-normal text-foreground">問題 {index + 1}: {question.text}</CardTitle>
              </CardHeader>
              <CardContent className="p-6 space-y-4">
                {question.subQuestions?.length ? (
                  question.subQuestions.map((subQ, subIndex) => (
                    <div key={subQ.id ?? subIndex} className="pt-4 border-t first:border-t-0 first:pt-0">
                      <p className="font-medium">({subIndex + 1}) {subQ.text}</p>
                      <AnswerPair
                        answerLines={answerToLines(mainAnswer?.subAnswers?.find(sa => sa.questionId === subQ.id))}
                        modelAnswer={modelAnswerText(subQ.modelAnswer)}
                      />
                    </div>
                  ))
                ) : (
                  <AnswerPair answerLines={answerToLines(mainAnswer)} modelAnswer={modelAnswerText(question.modelAnswer)} />
                )}

                <div className="pt-4 border-t space-y-2 text-sm">
                  <p><strong>得点:</strong> {questionGrade?.score ?? "－"} / {maxPoints} 点</p>
                  {questionGrade?.justification && (
                    <p className="whitespace-pre-wrap"><strong>採点の根拠:</strong> {questionGrade.justification}</p>
                  )}
                </div>
              </CardContent>
            </Card>
          );
        })}
      </CardContent>
    </Card>
  );
}

function AnswerPair({ answerLines, modelAnswer }: { answerLines: string[]; modelAnswer: string }) {
  return (
    <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mt-2">
      <div className="space-y-2">
        <Label className="flex items-center gap-2"><UserIcon className="w-4 h-4 text-muted-foreground" />受験者の回答</Label>
        <p className="p-3 rounded-md bg-muted text-sm min-h-[60px] whitespace-pre-wrap">{answerLines.join("\n") || "－"}</p>
      </div>
      <div className="space-y-2">
        <Label className="flex items-center gap-2"><CheckCircle className="w-4 h-4 text-muted-foreground" />模範解答</Label>
        <p className="p-3 rounded-md bg-green-50 dark:bg-green-900/20 text-sm min-h-[60px] whitespace-pre-wrap">{modelAnswer}</p>
      </div>
    </div>
  );
}
