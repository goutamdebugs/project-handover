import React, { useState, useEffect, useRef, type ChangeEvent } from "react";
import { useDispatch } from "react-redux";
import { Dialog } from "primereact/dialog";
import { Steps } from "primereact/steps";
import { TreeTable } from "primereact/treetable";
import { Column } from "primereact/column";
import { Toast } from "primereact/toast";

import Button from "../../components/ui/Button";
import Input from "../../components/ui/Input";
import Select from "../../components/ui/Select";

import { getManagersService } from "../../api";
import { registerWithPermissionsService } from "../../api/services/auth.service";
import { getAllRoles, getFlatPermissionsService, getRolePermissionsService } from "../../api/services/permission.service";
import { buildPermissionTree, getInitialSelection, selectionToPayload } from "../../utils/permissionUtils";

import type { EmployeeRole, IManager } from "../../types/employee.type";
import type { IPermissionItem, IRoleResponce } from "../../types/permission.type";
import type { TreeNode } from "primereact/treenode";

interface ICreateUserWizardProps {
  isOpen: boolean;
  onClose: () => void;
  onSuccess: () => void;
}

const INITIAL_FORM = {
  name: "",
  email: "",
  password: "",
  role: "" as unknown as EmployeeRole,
  managerId: null as number | null,
};

// Wizard steps configuration
const stepItems = [
  { label: "Fill up User details" },
  { label: "Assign role and permission" },
];

const CreateUserWizard: React.FC<ICreateUserWizardProps> = ({ isOpen, onClose, onSuccess }) => {
  const dispatch = useDispatch();
  const toast = useRef<Toast>(null);

  // Active step state (0 = User Details, 1 = Role & Permissions)
  const [activeIndex, setActiveIndex] = useState(0);

  // Form & Data States
  const [formData, setFormData] = useState(INITIAL_FORM);
  const [managers, setManagers] = useState<IManager[]>([]);
  const [submitting, setSubmitting] = useState(false);
  const [loadingManagers, setLoadingManagers] = useState(false);

  // Permission Tree States
  const [treeData, setTreeData] = useState<TreeNode[]>([]);
  const [flatData, setFlatData] = useState<IPermissionItem[]>([]);
  const [selectedKeys, setSelectedKeys] = useState<any>({});
  const [loadingPermissions, setLoadingPermissions] = useState(false);

  //get all roles and stor for dropdown 
  const [roles, setRoles] = useState<IRoleResponce[]>([]);

  // Reset form and fetch initial data when dialog opens
  // Reset form and fetch initial data when dialog opens
  useEffect(() => {
    if (isOpen) {
      setFormData(INITIAL_FORM);
      setActiveIndex(0);
      fetchManagers();
      fetchRoles();
      fetchBasePermissions();
    }
  }, [isOpen]);

  // Fetch role permissions whenever the role changes
  useEffect(() => {
    if (isOpen && formData.role) {
      fetchRolePermissions(formData.role);
    } else {
      setSelectedKeys({});
    }
  }, [formData.role, isOpen]);

  const fetchManagers = async () => {
    setLoadingManagers(true);
    try {
      const res = await getManagersService(dispatch);
      if (res.Success) setManagers(res.Result ?? []);
    } finally {
      setLoadingManagers(false);
    }
  };
  const fetchRoles = async () => {
    try {
      const res = await getAllRoles(dispatch);
      if (res.Success && res.Result) {
        setRoles(res.Result);
      }

    } catch (err) {
      console.error(err);
    }
  };
  // Uses getAllPermission API as requested
  const fetchBasePermissions = async () => {
    try {
      const res = await getFlatPermissionsService(dispatch);
      if (res.Success && res.Result) {
        setFlatData(res.Result);
        setTreeData(buildPermissionTree(res.Result));
      }
    } catch (err) {
      console.error(err);
    }
  };

  const fetchRolePermissions = async (roleName: string) => {
    setLoadingPermissions(true);
    try {
      const res = await getRolePermissionsService(dispatch, roleName);
      if (res.Success && res.Result) {
        setSelectedKeys(getInitialSelection(res.Result));
      }
    } finally {
      setLoadingPermissions(false);
    }
  };

  const handleChange = (e: ChangeEvent<HTMLInputElement | HTMLSelectElement>) => {
    const { name, value } = e.target;
    if (name === "managerId") {
      setFormData((p) => ({ ...p, managerId: value ? Number(value) : null }));
    } else {
      setFormData((p) => ({ ...p, [name]: value }));
    }
  };

  const handleRoleChange = (e: ChangeEvent<HTMLSelectElement>) => {
    const role = e.target.value as EmployeeRole;
    setFormData((p) => ({
      ...p,
      role,
      managerId: role === "Developer" ? p.managerId : null,
    }));
  };

  // Move to next step with basic validation
  const handleNext = () => {
    if (!formData.name || !formData.email || !formData.password) {
      toast.current?.show({
        severity: "warn",
        summary: "Validation Error",
        detail: "Please fill all required user details."
      });
      return;
    }
    setActiveIndex(1);
  };

  const handleBack = () => {
    setActiveIndex(0);
  };

  // Final submit function on Step 2
  const handleSubmit = async () => {
    setSubmitting(true);
    const finalPermissions = selectionToPayload(selectedKeys, flatData);
    const payload = { ...formData, permissions: finalPermissions };

    try {
      const res = await registerWithPermissionsService(dispatch, payload);
      if (res.Success) {
        onSuccess(); // Refresh table in parent
        onClose();   // Close dialog
      } else {
        toast.current?.show({
          severity: "error",
          summary: "Error",
          detail: res.Error || "Failed to create user."
        });
      }
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <Dialog
      visible={isOpen}
      onHide={onClose}
      header="Create New User"
      modal
      draggable={false}
      resizable={false}
      className="handover-dialog"
      style={{ width: "60rem", maxWidth: "95vw" }}
    >
      <Toast ref={toast} position="top-right" />

      <div className="pt-2 flex flex-col h-[600px]">
        {/* Step Navigation Header */}
        <div className="mb-6">
          <Steps
            model={stepItems}
            activeIndex={activeIndex}
            onSelect={(e) => setActiveIndex(e.index)}
            readOnly={false}
          />
        </div>

        {/* Form Body - Conditionally Rendered based on step */}
        <div className="flex-1 overflow-y-auto px-1 py-2">

          {/* STEP 1: USER DETAILS */}
          {activeIndex === 0 && (
            <div className="space-y-5 max-w-xl mx-auto mt-4">
              <Input
                id="name"
                name="name"
                label="Full name *"
                value={formData.name}
                onChange={handleChange}
                required
              />
              <Input
                id="email"
                name="email"
                type="email"
                label="Email *"
                value={formData.email}
                onChange={handleChange}
                required
              />
              <Input
                id="password"
                name="password"
                type="password"
                label="Temporary password *"
                value={formData.password}
                onChange={handleChange}
                required
                minLength={6}
              />
            </div>
          )}

          {/* STEP 2: ROLE & PERMISSIONS */}
          {activeIndex === 1 && (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6 h-full">

              {/* Role Selection Side */}
              <div className="space-y-5">
                <Select id="role" name="role" label="Select Role *" value={formData.role} onChange={handleRoleChange}>
                  <option value="" disabled>Select a role...</option>
                  {roles.map((r) => (
                    <option key={r.id} value={r.name}>{r.name}</option>
                  ))}
                </Select>

                {formData.role === "Developer" && (
                  <Select
                    id="managerId"
                    name="managerId"
                    label="Reporting manager"
                    value={formData.managerId ?? ""}
                    onChange={handleChange}
                    disabled={loadingManagers}
                  >
                    <option value="">Select manager</option>
                    {managers.map((m) => (
                      <option key={m.id} value={m.id}>{m.name}</option>
                    ))}
                  </Select>
                )}

                <div className="text-sm text-ink-400 mt-4 p-4 border border-white/[0.06] rounded bg-ink-900">
                  <p><strong>Note:</strong> Selecting a role will automatically assign default permissions. You can override them by checking/unchecking boxes in the table.</p>
                </div>
              </div>

              {/* Permission TreeTable Side */}
              <div className="flex flex-col border border-white/[0.06] rounded-md bg-ink-900 h-full overflow-hidden">
                <div className="p-3 border-b border-white/[0.06] bg-ink-850">
                  <span className="text-sm font-semibold text-ink-100">Permissions (Overrides)</span>
                </div>
                <div className="p-3 flex-1 overflow-y-auto">
                  {loadingPermissions ? (
                    <div className="text-center text-ink-400 py-10">Loading permissions...</div>
                  ) : (
                    <TreeTable
                      value={treeData}
                      selectionMode="checkbox"
                      selectionKeys={selectedKeys}
                      onSelectionChange={(e) => setSelectedKeys(e.value)}
                      className="p-treetable-sm w-full bg-transparent"
                    >
                      <Column field="name" header="Permission Level" expander></Column>
                    </TreeTable>
                  )}
                </div>
              </div>

            </div>
          )}
        </div>

        {/* Bottom Actions Footer */}
        <div className="mt-4 pt-4 border-t border-white/[0.06] flex justify-between">
          <Button type="button" variant="ghost" onClick={onClose} disabled={submitting}>
            Cancel
          </Button>

          <div className="flex gap-3">
            {activeIndex === 1 && (
              <Button type="button" variant="ghost" onClick={handleBack} disabled={submitting}>
                Back
              </Button>
            )}

            {activeIndex === 0 ? (
              <Button type="button" onClick={handleNext}>
                Next Step
              </Button>
            ) : (
              <Button type="button" loading={submitting} disabled={submitting} onClick={handleSubmit}>
                Submit
              </Button>
            )}
          </div>
        </div>

      </div>
    </Dialog>
  );
};

export default CreateUserWizard;