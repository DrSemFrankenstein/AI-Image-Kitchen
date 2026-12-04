import { useEffect } from 'react';
import { Icon } from './Icon';
import { acceptLegal, legalDocUrl } from '../lib/legal';

type Props = {
  onAccepted: () => void;
  onExit: () => void;
};

export function LegalConsentModal({ onAccepted, onExit }: Props) {
  useEffect(() => {
    const prev = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    return () => {
      document.body.style.overflow = prev;
    };
  }, []);

  const privacyHref = legalDocUrl('PRIVACY.md');
  const disclaimerHref = legalDocUrl('DISCLAIMER.md');

  const agree = () => {
    acceptLegal();
    onAccepted();
  };

  return (
    <div className="legalScreen" role="dialog" aria-modal aria-labelledby="legal-title">
      <button
        type="button"
        className="legalClose"
        onClick={onExit}
        aria-label="Exit without accepting"
      >
        <Icon name="x" size={22} />
      </button>

      <div className="legalScreenInner">
        <h2 id="legal-title">Before you use Simon AI Image Kitchen</h2>
        <p className="legalLead">
          By tapping Continue you agree to the Privacy Policy and Disclaimer. Use the X to exit
          without using the app.
        </p>

        <div className="legalScroll">
          <h3 className="legalH3">Privacy (summary)</h3>
          <ul className="legalList">
            <li>No developer server stores your keys, prompts, or images.</li>
            <li>
              API keys stay in browser memory for this tab. Generated images may be stored on your
              device (localStorage and IndexedDB).
            </li>
            <li>
              You send data directly to Google Gemini, Unsplash, and Pixabay under their policies.
            </li>
            <li>This build does not include analytics or ads in the source code.</li>
          </ul>
          <p>
            <a href={privacyHref} target="_blank" rel="noopener noreferrer">
              Read full Privacy Policy
            </a>
          </p>

          <h3 className="legalH3">Disclaimer (summary)</h3>
          <ul className="legalList">
            <li>The app is provided &quot;as is&quot; without warranties.</li>
            <li>
              You are responsible for API keys, uploads, prompts, legal compliance, and how you use
              AI-generated images.
            </li>
            <li>
              The developer is not liable for damages, claims, or losses from using the app or
              outputs, within the limits of applicable law and the MIT license.
            </li>
          </ul>
          <p>
            <a href={disclaimerHref} target="_blank" rel="noopener noreferrer">
              Read full Disclaimer
            </a>
          </p>
        </div>

        <p className="legalAgreeNote">
          I agree to the{' '}
          <a href={privacyHref} target="_blank" rel="noopener noreferrer">
            Privacy Policy
          </a>{' '}
          and{' '}
          <a href={disclaimerHref} target="_blank" rel="noopener noreferrer">
            Disclaimer
          </a>
          .
        </p>

        <button type="button" className="btn primary legalContinue" onClick={agree}>
          Continue (I agree)
        </button>
      </div>
    </div>
  );
}