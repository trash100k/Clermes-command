import { PageHead, Stat, Pill } from '@/components/ui';
import SkillBeam from '@/components/SkillBeam';
import { getSkills, getAgents } from '@/lib/data';

export const dynamic = 'force-dynamic';

export default async function SkillsPage() {
  const [skills, agents] = await Promise.all([getSkills(), getAgents()]);
  const claudeAgents = agents.filter((a) => a.kind === 'claude-code' || a.kind === 'hermes');

  return (
    <>
      <PageHead
        title="Skill Beam"
        sub="Push any skill, MCP server, or hook to any chat instance — fleet-wide"
        right={<Pill tone="teal">{skills.length} in catalog</Pill>}
      />

      <div className="grid cols-4 mb">
        <Stat k="Catalog" v={skills.length} d="skills · MCP · hooks" />
        <Stat k="MCP Servers" v={skills.filter((s) => s.kind === 'mcp-server').length} d="shared tools" />
        <Stat k="Hooks" v={skills.filter((s) => s.kind === 'hook').length} d="telemetry & guards" />
        <Stat k="Targetable" v={claudeAgents.length} d="Claude + Hermes nodes" />
      </div>

      <div className="card card-pad mb">
        <div className="sm mut">
          Powered by the Claude Code plugin marketplace + <code className="chip">npx skills add</code>. The hub keeps a private marketplace repo; beaming a skill queues an <code className="chip">install_skill</code> command that <b>clermes-agentd</b> applies on the target machine, then reports the new capability hash back — so you always know which instance has which skill. See the Connect Kit to enroll a machine.
        </div>
      </div>

      <SkillBeam skills={skills} agents={claudeAgents.map((a) => ({ name: a.name }))} />
    </>
  );
}
