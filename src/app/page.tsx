import QuestionBrowser from '@/components/QuestionBrowser';
import { getAllQuestions, getCategoryCounts, getCompanyCounts } from '@/lib/questions';

export default function HomePage({
  searchParams,
}: {
  searchParams?: { company?: string; category?: string; q?: string };
}) {
  const questions = getAllQuestions();
  const companyCounts = getCompanyCounts();
  const categoryCounts = getCategoryCounts();

  return (
    <QuestionBrowser
      questions={questions}
      companyCounts={companyCounts}
      categoryCounts={categoryCounts}
      initialCompany={searchParams?.company || ''}
      initialCategory={searchParams?.category || ''}
      initialQuery={searchParams?.q || ''}
    />
  );
}
