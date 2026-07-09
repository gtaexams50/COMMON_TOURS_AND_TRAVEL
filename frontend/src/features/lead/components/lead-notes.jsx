import { useState } from 'react';
import { motion } from 'framer-motion';
import { Loader2, Send, StickyNote } from 'lucide-react';
import { formatDistanceToNow } from '@/lib/date';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Textarea } from '@/components/ui/textarea';
import { useAddNote } from '../hooks/use-leads';

const containerVariants = {
  hidden: { opacity: 0 },
  show: {
    opacity: 1,
    transition: { staggerChildren: 0.04 },
  },
};

const itemVariants = {
  hidden: { opacity: 0, y: 8 },
  show: { opacity: 1, y: 0, transition: { duration: 0.2 } },
};

export function LeadNotes({ leadId, notes = [] }) {
  const [text, setText] = useState('');
  const addNote = useAddNote();

  const handleSubmit = (e) => {
    e.preventDefault();
    if (!text.trim()) return;

    addNote.mutate(
      { id: leadId, text: text.trim() },
      {
        onSuccess: () => setText(''),
      }
    );
  };

  const sortedNotes = [...notes].sort(
    (a, b) => new Date(b.createdAt) - new Date(a.createdAt)
  );

  return (
    <Card>
      <CardHeader className="pb-4">
        <CardTitle className="flex items-center gap-2 text-base">
          <StickyNote className="h-4 w-4 text-muted-foreground" />
          Internal Notes
          {notes.length > 0 && (
            <span className="rounded-md bg-muted px-1.5 py-0.5 text-xs font-normal text-muted-foreground">
              {notes.length}
            </span>
          )}
        </CardTitle>
      </CardHeader>
      <CardContent className="space-y-4">
        {/* Add note form */}
        <form onSubmit={handleSubmit} className="space-y-3">
          <Textarea
            placeholder="Add an internal note about this lead..."
            value={text}
            onChange={(e) => setText(e.target.value)}
            className="min-h-[80px] resize-none"
          />
          <div className="flex justify-end">
            <Button
              type="submit"
              size="sm"
              disabled={!text.trim() || addNote.isPending}
              className="gap-1.5"
            >
              {addNote.isPending ? (
                <>
                  <Loader2 className="h-3.5 w-3.5 animate-spin" />
                  Adding...
                </>
              ) : (
                <>
                  <Send className="h-3.5 w-3.5" />
                  Add Note
                </>
              )}
            </Button>
          </div>
        </form>

        {/* Notes list */}
        {sortedNotes.length === 0 ? (
          <p className="py-6 text-center text-sm text-muted-foreground">
            No notes yet. Add one above.
          </p>
        ) : (
          <motion.div
            variants={containerVariants}
            initial="hidden"
            animate="show"
            className="space-y-3"
          >
            {sortedNotes.map((note, idx) => (
              <motion.div
                key={note._id || idx}
                variants={itemVariants}
                className="rounded-xl border border-border/60 bg-muted/30 p-3"
              >
                <p className="whitespace-pre-wrap text-sm">{note.text}</p>
                <div className="mt-2 flex items-center gap-2 text-xs text-muted-foreground">
                  {note.createdBy?.name && <span>{note.createdBy.name}</span>}
                  <span>·</span>
                  <span>{formatDistanceToNow(note.createdAt)}</span>
                </div>
              </motion.div>
            ))}
          </motion.div>
        )}
      </CardContent>
    </Card>
  );
}
