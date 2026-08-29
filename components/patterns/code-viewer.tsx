"use client";

import { useState, useMemo } from "react";
import { ChevronDown } from "lucide-react";
import { Tree, File, Folder } from "@/components/ui/file-tree";
import { CodeBlock } from "@/components/code-block";
import { CopyButton } from "@/components/copy-button";
import { cn } from "@/lib/utils";

interface CodeViewerProps {
  files: Array<{
    path: string;
    content: string;
    lang?: "typescript" | "tsx" | "json";
    note?: string;
  }>;
  className?: string;
  onActivePathChange?: (path: string) => void;
}

interface FolderNode {
  name: string;
  children: (FolderNode | FileNode)[];
}

interface FileNode {
  name: string;
  path: string;
}

function buildTree(files: { path: string }[]): (FolderNode | FileNode)[] {
  const root: (FolderNode | FileNode)[] = [];

  for (const file of files) {
    const parts = file.path.split("/");
    let current = root;

    for (let i = 0; i < parts.length; i++) {
      const part = parts[i];
      const isFile = i === parts.length - 1;

      if (isFile) {
        current.push({ name: part, path: file.path });
      } else {
        let folder = current.find(
          (n): n is FolderNode => "children" in n && n.name === part
        );
        if (!folder) {
          folder = { name: part, children: [] };
          current.push(folder);
        }
        current = folder.children;
      }
    }
  }

  return root;
}

function TreeNodes({
  nodes,
  onSelect,
}: {
  nodes: (FolderNode | FileNode)[];
  onSelect: (path: string) => void;
}) {
  return (
    <>
      {nodes.map((node) => {
        if ("children" in node) {
          return (
            <Folder key={node.name} value={node.name} element={node.name}>
              <TreeNodes nodes={node.children} onSelect={onSelect} />
            </Folder>
          );
        }
        return (
          <File
            key={node.path}
            value={node.path}
            onClick={() => onSelect(node.path)}
          >
            <span>{node.name}</span>
          </File>
        );
      })}
    </>
  );
}

export function CodeViewer({ files, className, onActivePathChange }: CodeViewerProps) {
  const [activeFile, setActiveFile] = useState(files[0]?.path ?? "");
  const [mobileFileOpen, setMobileFileOpen] = useState(false);
  const currentFile = files.find((f) => f.path === activeFile) ?? files[0];
  const tree = useMemo(() => buildTree(files), [files]);

  const initialExpanded = useMemo(() => {
    const folders = new Set<string>();
    for (const file of files) {
      const parts = file.path.split("/");
      for (let i = 0; i < parts.length - 1; i++) {
        folders.add(parts[i]);
      }
    }
    return Array.from(folders);
  }, [files]);

  function select(path: string) {
    setActiveFile(path);
    onActivePathChange?.(path);
  }

  const lang =
    currentFile?.lang === "tsx" ? "tsx" : currentFile?.lang === "json" ? "json" : "typescript";

  return (
    <div className={cn("rounded-xl border border-border/50 overflow-hidden bg-card shadow-sm shadow-black/5 dark:shadow-black/30", className)}>
      <div className="md:hidden border-b border-border/60">
        <button
          type="button"
          onClick={() => setMobileFileOpen(!mobileFileOpen)}
          className="w-full flex items-center justify-between px-4 py-3 text-sm font-mono text-muted-foreground"
        >
          <span className="truncate">{currentFile?.path}</span>
          <ChevronDown className={`h-4 w-4 shrink-0 ml-2 transition-transform ${mobileFileOpen ? "rotate-180" : ""}`} />
        </button>
        {mobileFileOpen && (
          <div className="border-t border-border/60 max-h-60 overflow-y-auto bg-card">
            {files.map((file) => (
              <button
                type="button"
                key={file.path}
                onClick={() => {
                  select(file.path);
                  setMobileFileOpen(false);
                }}
                className={`w-full text-left px-4 py-2.5 text-sm font-mono transition-colors ${
                  file.path === activeFile
                    ? "bg-secondary text-foreground"
                    : "text-muted-foreground hover:bg-secondary/50"
                }`}
              >
                {file.path}
              </button>
            ))}
          </div>
        )}
      </div>

      <div className="flex">
        <div className="hidden md:block w-56 shrink-0 border-r border-border/60 bg-muted/20 pt-3 min-h-[280px]">
          <p className="px-4 pb-2 text-[10px] font-medium uppercase tracking-[0.14em] text-muted-foreground/80">
            Files
          </p>
          <Tree
            initialSelectedId={activeFile}
            initialExpandedItems={initialExpanded}
            className="text-[13px]"
            indicator={false}
          >
            <TreeNodes nodes={tree} onSelect={select} />
          </Tree>
        </div>

        <div className="flex-1 flex flex-col min-w-0">
          <div className="hidden md:flex items-center justify-between px-5 py-3 border-b border-border/60 bg-card">
            <span className="text-sm font-mono text-muted-foreground truncate">
              {currentFile?.path}
            </span>
            {currentFile && (
              <CopyButton text={currentFile.content} className="text-muted-foreground" />
            )}
          </div>

          <div className="flex md:hidden items-center justify-end px-4 py-2 border-b border-border/60 bg-card">
            {currentFile && (
              <CopyButton text={currentFile.content} className="text-muted-foreground" />
            )}
          </div>

          <div className="flex-1 overflow-auto p-3 sm:p-5 bg-[#fafafa] dark:bg-[#0a0a0a] min-h-[280px] max-h-[380px] sm:max-h-[480px]">
            {currentFile && (
              <CodeBlock code={currentFile.content} lang={lang} hideCopyButton />
            )}
          </div>
        </div>
      </div>

      {currentFile?.note && (
        <div className="border-t border-border/50 px-5 py-4 bg-muted/20">
          <p className="text-[11px] font-mono text-muted-foreground mb-1.5">{currentFile.path}</p>
          <p className="text-[14px] leading-relaxed text-foreground/80">{currentFile.note}</p>
        </div>
      )}
    </div>
  );
}
