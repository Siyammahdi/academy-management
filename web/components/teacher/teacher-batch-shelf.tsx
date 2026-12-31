import { BatchCard } from '@/components/batches/batch-card'
import { deriveBatchStatus } from '@/lib/batch-status'
import { ScrollArea } from '@/components/ui/scroll-area'
import type { BatchWithSeats, Course } from '@/lib/api-client'
import { cn } from '@/lib/utils'

interface TeacherBatchShelfProps {
  batches: BatchWithSeats[]
  courseById: Map<string, Pick<Course, 'title' | 'hasThumbnail' | 'updatedAt'>>
}

export function TeacherBatchShelf({
  batches,
  courseById,
}: TeacherBatchShelfProps) {
  if (batches.length === 0) {
    return (
      <div className="rounded-xl bg-primary-wash px-5 py-12 text-center">
        <p className="font-heading text-base font-semibold text-foreground">
          No batches assigned
        </p>
        <p className="mx-auto mt-1 max-w-sm text-sm text-muted-foreground">
          Ask an admin to assign you to a batch. Assigned batches will appear here.
        </p>
      </div>
    )
  }

  const cards = batches.map((batch) => {
    const course = courseById.get(batch.courseId)
    return (
      <BatchCard
        key={batch.id}
        courseId={batch.courseId}
        name={batch.name}
        status={deriveBatchStatus(batch)}
        capacity={batch.capacity}
        courseStartDate={batch.courseStartDate}
        seatsRemaining={batch.seatsRemaining}
        course={{
          title: course?.title ?? 'Course',
          hasThumbnail: course?.hasThumbnail,
          updatedAt: course?.updatedAt,
        }}
        workspaceHref={`/teacher/batches/${batch.id}`}
        facts={[]}
        secondaryActions={[
          {
            label: 'Roster',
            href: `/teacher/batches/${batch.id}/roster`,
          },
        ]}
        className="w-72 max-w-full shrink-0 snap-center md:w-auto md:max-w-none"
      />
    )
  })

  return (
    <>
      <ScrollArea className="-mx-3 w-[calc(100%+1.5rem)] md:hidden">
        <div className="flex snap-x snap-mandatory gap-3 px-3 pb-3">
          {cards}
        </div>
      </ScrollArea>
      <div
        className={cn(
          'hidden md:grid md:grid-cols-2 md:gap-4',
          'xl:grid-cols-3',
        )}
      >
        {cards}
      </div>
    </>
  )
}
