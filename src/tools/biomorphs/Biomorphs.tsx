import ToolHeader from '../../shared/components/ToolHeader';
import { useDocumentTitle } from '../../shared/hooks/useDocumentTitle';
import './Biomorphs.css';

interface BiomorphsProps {
  onBack: () => void;
}

const BIOMORPHS_LIVE_URL = 'https://biomorphs.arunsr.in/';
const BIOMORPHS_GITHUB_URL = 'https://github.com/arunsrin/biomorphs';

export default function Biomorphs({ onBack }: BiomorphsProps) {
  useDocumentTitle('Biomorphs Moved · Tools Hub');

  return (
    <div className="biomorphs-wrapper">
      <ToolHeader
        onBack={onBack}
        badge="Moved"
        title="Biomorphs Has Moved"
        subtitle="The older embedded version has been deprecated in favor of the full standalone app."
        className="biomorphs-header"
      />

      <main className="biomorphs-main">
        <section className="biomorphs-card" aria-labelledby="biomorphs-moved-heading">
          <div className="biomorphs-icon" aria-hidden="true">🧬</div>
          <h2 id="biomorphs-moved-heading" className="biomorphs-card-title">
            Now at biomorphs.arunsr.in
          </h2>
          <p className="biomorphs-card-desc">
            A full-fledged standalone implementation of Biomorphs now lives on its own site and
            repository. Visit the new app below or browse the source code on GitHub.
          </p>

          <div className="biomorphs-actions">
            <a
              href={BIOMORPHS_LIVE_URL}
              target="_blank"
              rel="noopener noreferrer"
              className="biomorphs-btn biomorphs-btn-primary"
            >
              Open Biomorphs App ↗
            </a>
            <a
              href={BIOMORPHS_GITHUB_URL}
              target="_blank"
              rel="noopener noreferrer"
              className="biomorphs-btn biomorphs-btn-secondary"
            >
              View Source on GitHub ↗
            </a>
          </div>
        </section>
      </main>
    </div>
  );
}
