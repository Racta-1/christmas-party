"use client";

import { useState } from "react";

export function EditName({ name, action }: { name: string; action: (formData: FormData) => Promise<void> }) {
  const [editing, setEditing] = useState(false);
  if (!editing) {
    return (
      <span className="name-cell">
        {name}
        <button type="button" className="btn small ghost" onClick={() => setEditing(true)} aria-label={`Edit ${name}`}>
          ✏️ Edit
        </button>
      </span>
    );
  }
  return (
    <form
      className="edit-name"
      action={async (fd) => {
        await action(fd);
        setEditing(false);
      }}
    >
      <input name="name" defaultValue={name} required maxLength={80} autoFocus aria-label="Guest name" />
      <button className="btn small yes">Save</button>
      <button type="button" className="btn small ghost" onClick={() => setEditing(false)}>
        Cancel
      </button>
    </form>
  );
}
