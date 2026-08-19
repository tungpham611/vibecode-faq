'use client';

export default function EditDeleteButtons({
  onEdit,
  onDelete,
  editTitle = 'Sửa',
  deleteTitle = 'Xoá',
}: {
  onEdit: (e: React.MouseEvent) => void;
  onDelete: (e: React.MouseEvent) => void;
  editTitle?: string;
  deleteTitle?: string;
}) {
  return (
    <div className="icon-action-group" onClick={(e) => e.stopPropagation()}>
      <button className="icon-action-btn icon-action-btn--edit" title={editTitle} aria-label={editTitle} onClick={onEdit}>
        <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
          <path d="M12 20h9" />
          <path d="M16.5 3.5a2.12 2.12 0 0 1 3 3L7 19l-4 1 1-4 12.5-12.5z" />
        </svg>
      </button>
      <button className="icon-action-btn icon-action-btn--delete" title={deleteTitle} aria-label={deleteTitle} onClick={onDelete}>
        ×
      </button>
    </div>
  );
}
