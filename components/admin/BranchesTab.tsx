"use client";
import { useState } from "react";
import { createBranch, deleteBranch, listBranches, updateBranch } from "@/lib/queries/branches";
import { errMsg } from "@/lib/queries/base";
import { useLoad } from "@/hooks/useLoad";
import type { Branch } from "@/lib/types";
import FormModal, { type FieldDef } from "../FormModal";
import { ConfirmDialog, StateBox } from "../ui";
import { useToast } from "../ToastProvider";
import { DataTable, TabHeader } from "./shared";

const fields: FieldDef[] = [
  { name: "branch_name", label: "Branch name", required: true },
  { name: "address", label: "Address", type: "textarea", required: true },
  { name: "city", label: "City", required: true },
  { name: "contact_number", label: "Contact number" },
];

export default function BranchesTab() {
  const { toast } = useToast();
  const { data, loading, error, reload } = useLoad(listBranches, [] as Branch[]);
  const [editing, setEditing] = useState<Branch | "new" | null>(null);
  const [deleting, setDeleting] = useState<Branch | null>(null);

  return (
    <div>
      <TabHeader title="Branches" addLabel="Add branch" onAdd={() => setEditing("new")} />
      <StateBox loading={loading} error={error} onRetry={reload} />
      {!loading && !error && (
        <DataTable
          rows={data}
          rowKey={(b) => b.branch_id}
          columns={[
            { header: "Branch", render: (b) => <span className="font-medium">{b.branch_name}</span> },
            { header: "City", render: (b) => b.city },
            { header: "Address", render: (b) => b.address },
            { header: "Contact", render: (b) => b.contact_number ?? "—" },
          ]}
          onEdit={setEditing}
          onDelete={setDeleting}
        />
      )}

      {editing && (
        <FormModal
          title={editing === "new" ? "Add branch" : "Edit branch"}
          fields={fields}
          initial={editing === "new" ? undefined : {
            branch_name: editing.branch_name, address: editing.address, city: editing.city,
            contact_number: editing.contact_number ?? "",
          }}
          onClose={() => setEditing(null)}
          onSubmit={async (v) => {
            try {
              const input = {
                branch_name: v.branch_name.trim(), address: v.address.trim(), city: v.city.trim(),
                contact_number: v.contact_number.trim() || null,
              };
              if (editing === "new") await createBranch(input);
              else await updateBranch(editing.branch_id, input);
              toast("success", "Branch saved.");
              await reload();
              return null;
            } catch (e) { return errMsg(e); }
          }}
        />
      )}

      {deleting && (
        <ConfirmDialog
          title="Delete branch?"
          message={`"${deleting.branch_name}" and all of its screens, seats and shows will be removed. Branches with existing reservations cannot be deleted.`}
          onClose={() => setDeleting(null)}
          onConfirm={async () => {
            try { await deleteBranch(deleting.branch_id); toast("success", "Branch deleted."); await reload(); }
            catch (e) { toast("error", errMsg(e)); }
          }}
        />
      )}
    </div>
  );
}
