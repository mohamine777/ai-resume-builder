/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import type React from 'react';
import {
  DndContext,
  closestCenter,
  KeyboardSensor,
  PointerSensor,
  useSensor,
  useSensors,
  DragEndEvent
} from '@dnd-kit/core';
import {
  arrayMove,
  SortableContext,
  sortableKeyboardCoordinates,
  verticalListSortingStrategy,
  useSortable
} from '@dnd-kit/sortable';
import { CSS } from '@dnd-kit/utilities';
import { GripVertical, Briefcase, GraduationCap, Award, FolderGit2 } from 'lucide-react';

interface SectionReorderProps {
  sectionOrder: string[];
  onChange: (newOrder: string[]) => void;
}

interface SectionItem {
  id: string;
  name: string;
  icon: React.ReactNode;
  description: string;
}

const SECTION_METADATA: Record<string, { name: string; icon: React.ReactNode; description: string }> = {
  experience: {
    name: 'Work History',
    icon: <Briefcase className="w-4 h-4 text-indigo-500" />,
    description: 'Professional experiences, bulleted action items, and STAR metrics.'
  },
  education: {
    name: 'Academic Education',
    icon: <GraduationCap className="w-4 h-4 text-emerald-500" />,
    description: 'University degrees, institutions, and graduation timelines.'
  },
  skills: {
    name: 'Areas of Expertise (Skills)',
    icon: <Award className="w-4 h-4 text-amber-500" />,
    description: 'Technical competencies, tools stack, and soft skillset keywords.'
  },
  projects: {
    name: 'Key Projects',
    icon: <FolderGit2 className="w-4 h-4 text-rose-500" />,
    description: 'Independent software builds, open source works, or case studies.'
  }
};

interface SortableItemProps {
  id: string;
  item: SectionItem;
  key?: React.Key;
}

function SortableItem({ id, item }: SortableItemProps) {
  const {
    attributes,
    listeners,
    setNodeRef,
    transform,
    transition,
    isDragging
  } = useSortable({ id });

  const style = {
    transform: CSS.Transform.toString(transform),
    transition,
    zIndex: isDragging ? 10 : 'auto',
  };

  return (
    <div
      ref={setNodeRef}
      style={style}
      className={`flex items-center gap-3 p-3.5 rounded-xl border bg-white dark:bg-zinc-950 text-left transition-shadow ${
        isDragging 
          ? 'border-indigo-400 dark:border-indigo-800 shadow-lg ring-2 ring-indigo-500/10' 
          : 'border-zinc-200/75 dark:border-zinc-800/85 hover:border-zinc-300 dark:hover:border-zinc-700 shadow-sm'
      }`}
    >
      {/* Drag handle */}
      <div
        {...attributes}
        {...listeners}
        className="cursor-grab active:cursor-grabbing p-1.5 rounded-lg text-zinc-400 hover:text-zinc-650 hover:bg-zinc-100 dark:hover:bg-zinc-900 transition-colors"
        title="Drag to reorder"
      >
        <GripVertical className="w-4 h-4" />
      </div>

      <div className="p-2 rounded-xl bg-zinc-50 dark:bg-zinc-900 shrink-0 border border-zinc-100 dark:border-zinc-800/30">
        {item.icon}
      </div>

      <div className="flex-1 min-w-0">
        <h4 className="text-xs font-bold text-zinc-850 dark:text-zinc-100 leading-none mb-1">
          {item.name}
        </h4>
        <p className="text-[10px] text-zinc-450 dark:text-zinc-500 truncate leading-none">
          {item.description}
        </p>
      </div>
    </div>
  );
}

export default function SectionReorder({ sectionOrder, onChange }: SectionReorderProps) {
  // Setup standard sensors for dnd pointer & keyboard
  const sensors = useSensors(
    useSensor(PointerSensor, {
      activationConstraint: {
        distance: 5, // 5px movement required to start dragging, letting nested inputs / buttons work well
      }
    }),
    useSensor(KeyboardSensor, {
      coordinateGetter: sortableKeyboardCoordinates,
    })
  );

  const handleDragEnd = (event: DragEndEvent) => {
    const { active, over } = event;
    if (over && active.id !== over.id) {
      const oldIndex = sectionOrder.indexOf(active.id as string);
      const newIndex = sectionOrder.indexOf(over.id as string);
      onChange(arrayMove(sectionOrder, oldIndex, newIndex));
    }
  };

  const currentItems = sectionOrder.map(id => {
    const meta = SECTION_METADATA[id] || {
      name: id.charAt(0).toUpperCase() + id.slice(1),
      icon: <Award className="w-4 h-4 text-zinc-500" />,
      description: 'Resume section'
    };
    return {
      id,
      ...meta
    };
  });

  return (
    <div className="space-y-3.5">
      <div className="text-left">
        <h4 className="font-display font-semibold text-xs uppercase tracking-wider text-zinc-500 mb-1">
          Arrange Resume Content Sections
        </h4>
        <p className="text-[10px] text-zinc-450 dark:text-zinc-500 leading-relaxed">
          Drag and drop sections to change their appearance order in the template render. By default, sections are structured according to historical standards.
        </p>
      </div>

      <DndContext
        sensors={sensors}
        collisionDetection={closestCenter}
        onDragEnd={handleDragEnd}
      >
        <SortableContext
          items={sectionOrder}
          strategy={verticalListSortingStrategy}
        >
          <div className="space-y-2 mt-2">
            {currentItems.map((item) => (
              <SortableItem key={item.id} id={item.id} item={item} />
            ))}
          </div>
        </SortableContext>
      </DndContext>
    </div>
  );
}
