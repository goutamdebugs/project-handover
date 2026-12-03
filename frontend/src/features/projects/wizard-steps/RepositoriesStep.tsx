import React from "react";

import Input from "../../../components/ui/Input";
import Textarea from "../../../components/ui/Textarea";

import type { IRepositoriesRequest } from "../../../types/project/repositories.type";

interface Props {
  data: IRepositoriesRequest;
  onChange: (updated: IRepositoriesRequest) => void;
}

export const INITIAL_REPOSITORY: IRepositoriesRequest = {
  name: "",
  url: "",
  provider: "GitHub",
  mainBranch: "main",
  developmentBranch: "develop",
  releaseBranch: "release",
  branchingStrategy: "",
  monorepoStructure: "",
  buildCommands: "",
  testCommands: "",
  importants: "",
};

const RepositoriesStep: React.FC<Props> = ({ data, onChange }) => {
  const handleChange = (
    e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>
  ) => {
    const { name, value } = e.target;
    onChange({ ...data, [name]: value });
  };

  return (
    <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
      <Input
        name="name"
        label="Repository Name *"
        value={data.name}
        onChange={handleChange}
        placeholder="e.g. backend-api"
        required
      />
      <Input
        name="provider"
        label="Provider *"
        value={data.provider}
        onChange={handleChange}
        placeholder="GitHub / GitLab"
        required
      />

      <div className="md:col-span-2">
        <Input
          name="url"
          label="Repository URL *"
          value={data.url}
          onChange={handleChange}
          placeholder="https://github.com/..."
          required
        />
      </div>

      <Input
        name="mainBranch"
        label="Main Branch"
        value={data.mainBranch || ""}
        onChange={handleChange}
        placeholder="main"
      />
      <Input
        name="developmentBranch"
        label="Dev Branch"
        value={data.developmentBranch || ""}
        onChange={handleChange}
        placeholder="develop"
      />
      <Input
        name="releaseBranch"
        label="Release Branch"
        value={data.releaseBranch || ""}
        onChange={handleChange}
        placeholder="release"
      />
      <Input
        name="branchingStrategy"
        label="Branching Strategy"
        value={data.branchingStrategy || ""}
        onChange={handleChange}
        placeholder="Git Flow"
      />

      <Input
        name="monorepoStructure"
        label="Monorepo Structure"
        value={data.monorepoStructure || ""}
        onChange={handleChange}
        placeholder="Yes / No"
      />
      <Input
        name="buildCommands"
        label="Build Commands"
        value={data.buildCommands || ""}
        onChange={handleChange}
        placeholder="npm run build"
      />
      <Input
        name="testCommands"
        label="Test Commands"
        value={data.testCommands || ""}
        onChange={handleChange}
        placeholder="npm run test"
      />

      <div className="md:col-span-2">
        <Textarea
          name="importants"
          label="Important Notes"
          value={data.importants || ""}
          onChange={handleChange}
          placeholder="Setup instructions..."
        />
      </div>
    </div>
  );
};

export default RepositoriesStep;