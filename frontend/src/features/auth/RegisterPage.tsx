import React, { useState, useEffect, type FormEvent, type ChangeEvent, useRef } from "react";
import { useDispatch } from "react-redux";
import { Tree, type TreeCheckboxSelectionKeys } from "primereact/tree";
import type { TreeNode } from "primereact/treenode";
import { Toast } from "primereact/toast";

import { getManagersService } from "../../api";
import { registerWithPermissionsService } from "../../api/services/auth.service"; 
import { getFlatPermissionsService, getRolePermissionsService } from "../../api/services/permission.service";
import { buildPermissionTree, getInitialSelection, selectionToPayload } from "../../utils/permissionUtils";
import type { EmployeeRole, IManager } from "../../types/employee.type";
import type { IPermissionItem } from "../../types/permission.type";

import Button from "../../components/ui/Button";
import Input from "../../components/ui/Input";
import Select from "../../components/ui/Select";
import Card from "../../components/ui/Card";

const RegisterPage: React.FC = () => {
  const dispatch = useDispatch();
  
  // Reference for PrimeReact Toast
  const toast = useRef<Toast>(null);

  // Form State
  const [formData, setFormData] = useState({
    name: "",
    email: "",
    password: "",
    role: "Developer" as EmployeeRole,
    managerId: null as number | null,
  });

  // Data States
  const [managers, setManagers] = useState<IManager[]>([]);
  const [treeData, setTreeData] = useState<TreeNode[]>([]);
  const [flatData, setFlatData] = useState<IPermissionItem[]>([]);
  const [selectedKeys, setSelectedKeys] = useState<TreeCheckboxSelectionKeys>({});
  
  // Loading States
  const [loadingManagers, setLoadingManagers] = useState(false);
  const [loadingPermissions, setLoadingPermissions] = useState(false);
  const [submitting, setSubmitting] = useState(false);

  // Initial Fetch: Managers & Base Flat Permissions
  useEffect(() => {
    fetchManagers();
    fetchBasePermissions();
  }, [dispatch]);

  // Fetch Permissions when Role changes
  useEffect(() => {
    fetchRolePermissions(formData.role);
  }, [formData.role]);

  const fetchManagers = async () => {
    setLoadingManagers(true);
    try {
      const res = await getManagersService(dispatch);
      if (res.Success) setManagers(res.Result ?? []);
    } finally {
      setLoadingManagers(false);
    }
  };

  const fetchBasePermissions = async () => {
    try {
      const res = await getFlatPermissionsService(dispatch);
      if (res.Success && res.Result) {
        setFlatData(res.Result);
        setTreeData(buildPermissionTree(res.Result));
      }
    } catch (error) {
      toast.current?.show({ severity: 'error', summary: 'Error', detail: 'Failed to load base permissions' });
    }
  };

  const fetchRolePermissions = async (roleName: string) => {
    setLoadingPermissions(true);
    try {
      const res = await getRolePermissionsService(dispatch, roleName);
      if (res.Success && res.Result) {
        // Pre-check checkboxes based on role
        setSelectedKeys(getInitialSelection(res.Result));
      }
    } catch (error) {
      toast.current?.show({ severity: 'error', summary: 'Error', detail: 'Failed to load role permissions' });
    } finally {
      setLoadingPermissions(false);
    }
  };

  const handleChange = (e: ChangeEvent<HTMLInputElement | HTMLSelectElement>) => {
    const { name, value } = e.target;
    if (name === "managerId") {
      setFormData((prev) => ({ ...prev, managerId: value ? Number(value) : null }));
    } else {
      setFormData((prev) => ({ ...prev, [name]: value }));
    }
  };

  const handleSubmit = async (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    setSubmitting(true);

    // Build the final payload including non-redundant overrides
    const finalPermissions = selectionToPayload(selectedKeys, flatData);
    
    const payload = {
      ...formData,
      permissions: finalPermissions
    };

    try {
      const res = await registerWithPermissionsService(dispatch, payload);
      if (res.Success) {
        toast.current?.show({ severity: 'success', summary: 'Success', detail: 'User created successfully!' });
        
        // Reset form
        setFormData({ name: "", email: "", password: "", role: "Developer", managerId: null });
        fetchRolePermissions("Developer");
      } else {
        toast.current?.show({ severity: 'error', summary: 'Registration Failed', detail: res.Error || 'Failed to create user' });
      }
    } catch {
      toast.current?.show({ severity: 'error', summary: 'Error', detail: 'An unexpected error occurred' });
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="mx-auto max-w-4xl grid grid-cols-1 lg:grid-cols-2 gap-6">
      {/* Toast Component for Notifications */}
      <Toast ref={toast} position="top-right" />

      {/* Left Column: Form */}
      <div>
        <div className="mb-6">
          <h1 className="text-2xl font-bold text-ink-100">Create user</h1>
          <p className="mt-1 text-sm text-ink-400">Add a new team member.</p>
        </div>

        <Card padded={false}>
          <div className="p-6">
            <form onSubmit={handleSubmit} className="space-y-5">
              <Input id="name" name="name" label="Full name *" value={formData.name} onChange={handleChange} required />
              <Input id="email" name="email" type="email" label="Email *" value={formData.email} onChange={handleChange} required />
              <Input id="password" name="password" type="password" label="Temporary password *" value={formData.password} onChange={handleChange} required minLength={6} />
              
              <Select id="role" name="role" label="Role" value={formData.role} onChange={handleChange}>
                <option value="Admin">Admin</option>
                <option value="Developer">Developer</option>
                <option value="Manager">Manager</option>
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

              <Button type="submit" loading={submitting} disabled={submitting || loadingPermissions} className="w-full">
                {submitting ? "Creating…" : "Create user"}
              </Button>
            </form>
          </div>
        </Card>
      </div>

      {/* Right Column: Permission Tree */}
      <div>
        <div className="mb-6">
          <h2 className="text-xl font-bold text-ink-100">Effective Permissions</h2>
          <p className="mt-1 text-sm text-ink-400">Modify base role permissions (Overrides).</p>
        </div>
        
        {/* Replaced custom h-[600px] with h-150 to resolve tailwind warning */}
        <Card padded={false} className="h-150 flex flex-col">
          {loadingPermissions ? (
             <div className="p-6 text-center text-ink-400">Loading role defaults...</div>
          ) : (
            <div className="p-4 flex-1 overflow-y-auto">
              <Tree
                value={treeData}
                selectionMode="checkbox"
                selectionKeys={selectedKeys}
                onSelectionChange={(e) => setSelectedKeys(e.value as TreeCheckboxSelectionKeys)}
                className="w-full bg-transparent text-ink-100"
              />
            </div>
          )}
        </Card>
      </div>
    </div>
  );
};

export default RegisterPage;