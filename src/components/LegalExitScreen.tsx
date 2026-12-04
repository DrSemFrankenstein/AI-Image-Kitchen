import { useEffect } from 'react';

type Props = {
  onReview: () => void;
};

export function LegalExitScreen({ onReview }: Props) {
  useEffect(() => {
    const prev = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    return () => {
      document.body.style.overflow = prev;
    };
  }, []);

  return (
    <div className="legalScreen legalExit" role="status">
      <p className="legalExitTitle">Simon AI Image Kitchen</p>
      <p className="legalExitText">
        You left without accepting the Privacy Policy and Disclaimer. The app stays closed until
        you agree.
      </p>
      <button type="button" className="btn primary legalContinue" onClick={onReview}>
        Review terms
      </button>
    </div>
  );
}