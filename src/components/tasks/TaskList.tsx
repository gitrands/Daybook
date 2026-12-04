import { AnimatePresence, motion, useReducedMotion } from 'motion/react';
import { useRef } from 'react';
import { Virtuoso } from 'react-virtuoso';
import {
  EASE_OUT,
  TRANSITION_UI_EXIT,
  consumeLastTaskAddWasKeyboard,
} from '../../lib/motion';
import type { LocalDateString, Task } from '../../types/models';
import { TaskRow } from './TaskRow';

interface TaskListProps {
  tasks: readonly Task[];
  today: LocalDateString;
  showDueDate?: boolean;
  isOverdue?: boolean;
  useWindowScroll?: boolean;
  maxContainerHeight?: number;
}

const VIRTUALIZATION_THRESHOLD = 40;

function AnimatedTaskItem({
  task,
  today,
  showDueDate,
  isOverdue,
}: {
  task: Task;
  today: LocalDateString;
  showDueDate: boolean;
  isOverdue: boolean;
}) {
  const reduceMotion = useReducedMotion();
  const skipEnterRef = useRef<boolean | null>(null);
  if (skipEnterRef.current === null) {
    skipEnterRef.current = consumeLastTaskAddWasKeyboard();
  }

  return (
    <motion.div
      initial={
        skipEnterRef.current
          ? false
          : {
              opacity: 0,
              transform: reduceMotion
                ? 'translateY(0px) scale(1)'
                : 'translateY(-4px) scale(0.985)',
            }
      }
      animate={{
        opacity: 1,
        transform: 'translateY(0px) scale(1)',
        transition: { duration: 0.18, ease: EASE_OUT },
      }}
      exit={{
        opacity: 0,
        transform: reduceMotion
          ? 'translateY(0px) scale(1)'
          : 'translateY(-4px) scale(0.985)',
        transition: TRANSITION_UI_EXIT,
      }}
    >
      <TaskRow
        task={task}
        today={today}
        showDueDate={showDueDate}
        isOverdue={isOverdue}
      />
    </motion.div>
  );
}

export function TaskList({
  tasks,
  today,
  showDueDate = false,
  isOverdue = false,
  useWindowScroll = true,
  maxContainerHeight = 360,
}: TaskListProps) {
  if (tasks.length === 0) return null;

  if (tasks.length <= VIRTUALIZATION_THRESHOLD) {
    return (
      <div className="overflow-hidden rounded-[var(--radius-md)] border border-hairline bg-surface px-2 md:px-3">
        <AnimatePresence initial={false} mode="popLayout">
          {tasks.map((task) => (
            <AnimatedTaskItem
              key={task.id}
              task={task}
              today={today}
              showDueDate={showDueDate}
              isOverdue={isOverdue}
            />
          ))}
        </AnimatePresence>
      </div>
    );
  }

  return (
    <div className="rounded-[var(--radius-md)] border border-hairline bg-surface px-2 md:px-3">
      <Virtuoso
        useWindowScroll={useWindowScroll}
        className={useWindowScroll ? undefined : 'overscroll-contain'}
        style={useWindowScroll ? undefined : { height: maxContainerHeight }}
        data={tasks as Task[]}
        computeItemKey={(_index, task) => task.id}
        itemContent={(_index, task) => (
          <TaskRow
            task={task}
            today={today}
            showDueDate={showDueDate}
            isOverdue={isOverdue}
          />
        )}
      />
    </div>
  );
}
