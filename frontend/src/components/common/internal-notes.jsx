import { useState } from 'react';
import { Plus, StickyNote } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Textarea } from '@/components/ui/textarea';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { formatDistanceToNow } from '@/lib/date';

export function InternalNotes({ notes = [], onAddNote, readOnly = false, title = 'Internal Notes' }) {
  const [content, setContent] = useState('');
  const [isAdding, setIsAdding] = useState(false);

  const handleAdd = () => {
    if (!content.trim() || !onAddNote) return;
    onAddNote(content.trim());
    setContent('');
    setIsAdding(false);
  };

  return (
    <Card>
      <CardHeader className="flex flex-row items-center justify-between space-y-0">
        <CardTitle className="flex items-center gap-2 text-base">
          <StickyNote className="h-4 w-4" />
          {title}
        </CardTitle>
        {!readOnly && onAddNote && (
          <Button variant="outline" size="sm" onClick={() => setIsAdding((prev) => !prev)}>
            <Plus className="h-4 w-4" />
            Add Note
          </Button>
        )}
      </CardHeader>
      <CardContent className="space-y-4">
        {isAdding && (
          <div className="space-y-3">
            <Textarea
              value={content}
              onChange={(e) => setContent(e.target.value)}
              placeholder="Write an internal note..."
              rows={3}
            />
            <div className="flex gap-2">
              <Button size="sm" onClick={handleAdd}>
                Save Note
              </Button>
              <Button size="sm" variant="ghost" onClick={() => setIsAdding(false)}>
                Cancel
              </Button>
            </div>
          </div>
        )}

        {notes.length === 0 ? (
          <p className="text-sm text-muted-foreground">No internal notes yet.</p>
        ) : (
          <div className="space-y-3">
            {notes.map((note) => (
              <div key={note.id} className="rounded-xl border border-border bg-muted/30 p-3">
                <p className="text-sm">{note.content}</p>
                <p className="mt-2 text-xs text-muted-foreground">
                  {note.author} · {formatDistanceToNow(note.createdAt)}
                </p>
              </div>
            ))}
          </div>
        )}
      </CardContent>
    </Card>
  );
}
