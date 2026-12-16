import React, { useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { CheckCircle2, FileUp, ShieldAlert, Trash2, ArrowLeft, ArrowRight } from 'lucide-react';
import { useAuth } from '../context/AuthContext.tsx';
import {
  createDemoApplicationDocument,
  createOrUpdateLoanApplication,
  createSafeId,
} from '../lib/firebase.ts';
import { formatINR } from '../utils/finance.ts';
import type { LoanApplication } from '../types/bank.ts';

interface WizardProps {
  initialLoanType?: string;
  initialAmount?: number;
  initialTenure?: number;
  initialProductId?: string;
  editingApplication?: LoanApplication | null;
  onSuccess: (appId: string, refNumber: string, status: string) => void;
  onCancel: () => void;
}

interface PendingDoc {
  docType: string;
  fileName: string;
  fileSizeBytes: number;
  mimeType: string;
}

const DOC_TYPES = [
  'PAN Card (Demo Sample Only)',
  'Identity Proof (Demo Sample)',
  'Address Proof (Demo Sample)',
  'Salary Slips (Demo Sample)',
  'Bank Statements (Demo Sample)',
  'Other Supporting Document',
];

export const LoanApplicationWizard: React.FC<WizardProps> = ({
  initialLoanType = 'personal-loan',
  initialAmount = 500000,
  initialTenure = 36,
  initialProductId = '',
  editingApplication = null,
  onSuccess,
  onCancel,
}) => {
  const { user, profile, categories, products } = useAuth();
  const [step, setStep] = useState(1);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState('');

  const [refNumber] = useState(
    editingApplication?.referenceNumber ||
      `1B-${new Date().getFullYear()}-${Math.floor(100000 + Math.random() * 900000)}`,
  );

  // Step 1: Personal
  const [applicantName, setApplicantName] = useState(
    editingApplication?.applicantName || profile?.fullName || user?.displayName || '',
  );
  const [dob, setDob] = useState(editingApplication?.dob || profile?.dob || '1994-06-15');
  const [gender, setGender] = useState(editingApplication?.gender || profile?.gender || '');
  const [applicantEmail, setApplicantEmail] = useState(
    editingApplication?.applicantEmail || profile?.email || user?.email || '',
  );
  const [applicantMobile, setApplicantMobile] = useState(
    editingApplication?.applicantMobile || profile?.mobile || '',
  );
  const [address, setAddress] = useState(editingApplication?.address || profile?.address || '');
  const [city, setCity] = useState(editingApplication?.city || profile?.city || '');
  const [stateName, setStateName] = useState(editingApplication?.state || profile?.state || '');
  const [pincode, setPincode] = useState(editingApplication?.pincode || profile?.pincode || '');

  // Step 2: Employment
  const [employmentType, setEmploymentType] = useState(
    editingApplication?.employmentType || profile?.employmentType || 'Salaried',
  );
  const [employerName, setEmployerName] = useState(editingApplication?.employerName || '');
  const [employmentDurationMonths, setEmploymentDurationMonths] = useState(
    editingApplication?.employmentDurationMonths || 24,
  );
  const [monthlyIncome, setMonthlyIncome] = useState(
    editingApplication?.monthlyIncome || profile?.monthlyIncome || 75000,
  );
  const [otherIncome, setOtherIncome] = useState(editingApplication?.otherIncome || 0);
  const [existingEmis, setExistingEmis] = useState(editingApplication?.existingEmis || 0);

  // Step 3: Loan
  const [loanType, setLoanType] = useState(editingApplication?.loanType || initialLoanType);
  const [productId, setProductId] = useState(editingApplication?.productId || initialProductId);
  const [requestedAmount, setRequestedAmount] = useState(
    editingApplication?.requestedAmount || initialAmount,
  );
  const [preferredTenureMonths, setPreferredTenureMonths] = useState(
    editingApplication?.preferredTenureMonths || initialTenure,
  );
  const [loanPurpose, setLoanPurpose] = useState(editingApplication?.loanPurpose || '');

  // Step 4: Demo Documents
  const [selectedDocType, setSelectedDocType] = useState(DOC_TYPES[0]);
  const [pendingDocs, setPendingDocs] = useState<PendingDoc[]>([]);
  const [demoConsent, setDemoConsent] = useState(true);

  const handleFileSelect = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setPendingDocs((prev) => [
      ...prev,
      {
        docType: selectedDocType,
        fileName: file.name,
        fileSizeBytes: file.size,
        mimeType: file.type || 'application/pdf',
      },
    ]);
    e.target.value = '';
  };

  const addSamplePlaceholderDoc = () => {
    setPendingDocs((prev) => [
      ...prev,
      {
        docType: selectedDocType,
        fileName: `demo_${selectedDocType.toLowerCase().replace(/[^a-z0-9]+/g, '_')}.pdf`,
        fileSizeBytes: 128400,
        mimeType: 'application/pdf',
      },
    ]);
  };

  const handlePersist = async (targetStatus: 'Draft' | 'Submitted') => {
    if (!user || !user.emailVerified) {
      setError('Please sign in with a verified account to submit.');
      return;
    }
    if (!applicantName.trim() || !applicantEmail.trim()) {
      setError('Applicant name and email are required.');
      return;
    }
    if (targetStatus === 'Submitted' && !demoConsent) {
      setError('Please confirm the demo environment consent checkbox.');
      return;
    }

    setError('');
    setSubmitting(true);
    try {
      const catName = categories.find((c) => c.slug === loanType)?.name || loanType;
      const appId = await createOrUpdateLoanApplication(
        user.uid,
        {
          referenceNumber: refNumber,
          userId: user.uid,
          applicantName: applicantName.trim(),
          applicantEmail: applicantEmail.trim(),
          applicantMobile: applicantMobile.trim() || '9000000000',
          dob,
          gender,
          address,
          city,
          state: stateName,
          pincode,
          employmentType,
          employerName,
          employmentDurationMonths: Number(employmentDurationMonths),
          monthlyIncome: Number(monthlyIncome),
          otherIncome: Number(otherIncome),
          existingEmis: Number(existingEmis),
          loanType: catName,
          productId,
          requestedAmount: Number(requestedAmount),
          preferredTenureMonths: Number(preferredTenureMonths),
          loanPurpose,
          status: targetStatus,
          isDemoMode: true,
        },
        editingApplication?.id,
        editingApplication?.status,
      );

      for (const d of pendingDocs) {
        await createDemoApplicationDocument(
          user.uid,
          appId,
          d.docType,
          d.fileName,
          d.fileSizeBytes,
          d.mimeType,
        );
      }

      onSuccess(appId || createSafeId('app'), refNumber, targetStatus);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Unable to save application.');
    } finally {
      setSubmitting(false);
    }
  };

  const stepLabels = ['Personal', 'Employment', 'Loan Details', 'Documents', 'Review & Submit'];

  return (
    <div className="card-3d bg-white dark:bg-[#210B1A] border border-pink-200/80 dark:border-pink-900/60 rounded-3xl p-6 sm:p-8 space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-5 border-b border-pink-100 dark:border-pink-900/60">
        <div>
          <div className="text-xs font-mono-num text-[#DB2777] dark:text-[#F472B6] font-semibold">
            Ref: {refNumber} · Demo Mode
          </div>
          <h2 className="font-display text-2xl font-bold text-[#2A0D1E] dark:text-white mt-0.5">
            {editingApplication ? 'Continue Loan Application' : 'New Loan Application'}
          </h2>
        </div>
        <button
          type="button"
          onClick={onCancel}
          className="text-xs font-semibold text-[#643B52] hover:text-[#2A0D1E] dark:text-pink-200/75 dark:hover:text-white"
        >
          Back to Applications
        </button>
      </div>

      {/* Stepper + Progress Bar */}
      <div className="space-y-3">
        <div className="grid grid-cols-5 gap-2">
          {stepLabels.map((label, idx) => {
            const sNum = idx + 1;
            const active = step === sNum;
            const done = step > sNum;
            return (
              <button
                key={label}
                type="button"
                onClick={() => setStep(sNum)}
                className={`p-2.5 rounded-xl text-left border transition-all ${
                  active
                    ? 'btn-3d-pink text-white border-[#EC4899]'
                    : done
                    ? 'bg-teal-50 dark:bg-teal-950/30 border-teal-200 dark:border-teal-800 text-[#0D9488] dark:text-[#5EEAD4]'
                    : 'bg-[#FFF7FA] dark:bg-[#2D1125] border-pink-200/80 dark:border-pink-800/70 text-[#643B52] dark:text-pink-200/70'
                }`}
              >
                <div className="text-[11px] font-mono-num font-bold">0{sNum}</div>
                <div className="text-xs font-semibold truncate">{label}</div>
              </button>
            );
          })}
        </div>
        <div className="h-1.5 w-full rounded-full bg-pink-100 dark:bg-[#2D1125] overflow-hidden">
          <div
            className="h-full bg-gradient-to-r from-[#EC4899] to-[#14B8A6] transition-all duration-300"
            style={{ width: `${(step / 5) * 100}%` }}
          />
        </div>
      </div>

      {/* Animated Step Views */}
      <AnimatePresence mode="wait">
        {step === 1 && (
          <motion.div
            key="wiz-step-1"
            initial={{ opacity: 0, x: 10 }}
            animate={{ opacity: 1, x: 0 }}
            exit={{ opacity: 0, x: -10 }}
            transition={{ duration: 0.18 }}
            className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4"
          >
            <div>
              <label className="block text-xs font-semibold mb-1.5">Full Name</label>
              <input
                type="text"
                required
                value={applicantName}
                onChange={(e) => setApplicantName(e.target.value)}
                className="w-full px-3.5 py-2.5 rounded-xl bg-[#FFF7FA] dark:bg-[#2D1125] border border-pink-200/80 dark:border-pink-800/70 text-sm focus:outline-none focus:ring-2 focus:ring-[#EC4899]"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold mb-1.5">Date of Birth</label>
              <input
                type="date"
                value={dob}
                onChange={(e) => setDob(e.target.value)}
                className="w-full px-3.5 py-2.5 rounded-xl bg-[#FFF7FA] dark:bg-[#2D1125] border border-pink-200/80 dark:border-pink-800/70 text-sm focus:outline-none focus:ring-2 focus:ring-[#EC4899]"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold mb-1.5">Gender (Optional)</label>
              <select
                value={gender}
                onChange={(e) => setGender(e.target.value)}
                className="w-full px-3.5 py-2.5 rounded-xl bg-[#FFF7FA] dark:bg-[#2D1125] border border-pink-200/80 dark:border-pink-800/70 text-sm focus:outline-none focus:ring-2 focus:ring-[#EC4899]"
              >
                <option value="">Prefer not to specify</option>
                <option value="Female">Female</option>
                <option value="Male">Male</option>
                <option value="Non-binary">Non-binary</option>
              </select>
            </div>
            <div>
              <label className="block text-xs font-semibold mb-1.5">Email Address</label>
              <input
                type="email"
                required
                value={applicantEmail}
                onChange={(e) => setApplicantEmail(e.target.value)}
                className="w-full px-3.5 py-2.5 rounded-xl bg-[#FFF7FA] dark:bg-[#2D1125] border border-pink-200/80 dark:border-pink-800/70 text-sm focus:outline-none focus:ring-2 focus:ring-[#EC4899]"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold mb-1.5">Mobile Number</label>
              <input
                type="tel"
                value={applicantMobile}
                onChange={(e) => setApplicantMobile(e.target.value)}
                placeholder="+91 98765 43210"
                className="w-full px-3.5 py-2.5 rounded-xl bg-[#FFF7FA] dark:bg-[#2D1125] border border-pink-200/80 dark:border-pink-800/70 text-sm font-mono-num focus:outline-none focus:ring-2 focus:ring-[#EC4899]"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold mb-1.5">PIN Code</label>
              <input
                type="text"
                maxLength={10}
                value={pincode}
                onChange={(e) => setPincode(e.target.value)}
                placeholder="560001"
                className="w-full px-3.5 py-2.5 rounded-xl bg-[#FFF7FA] dark:bg-[#2D1125] border border-pink-200/80 dark:border-pink-800/70 text-sm font-mono-num focus:outline-none focus:ring-2 focus:ring-[#EC4899]"
              />
            </div>
            <div className="sm:col-span-2 lg:col-span-3">
              <label className="block text-xs font-semibold mb-1.5">Residential Address (Demo Safe)</label>
              <input
                type="text"
                value={address}
                onChange={(e) => setAddress(e.target.value)}
                placeholder="12th Main, Indiranagar"
                className="w-full px-3.5 py-2.5 rounded-xl bg-[#FFF7FA] dark:bg-[#2D1125] border border-pink-200/80 dark:border-pink-800/70 text-sm focus:outline-none focus:ring-2 focus:ring-[#EC4899]"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold mb-1.5">City</label>
              <input
                type="text"
                value={city}
                onChange={(e) => setCity(e.target.value)}
                placeholder="Bengaluru"
                className="w-full px-3.5 py-2.5 rounded-xl bg-[#FFF7FA] dark:bg-[#2D1125] border border-pink-200/80 dark:border-pink-800/70 text-sm focus:outline-none focus:ring-2 focus:ring-[#EC4899]"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold mb-1.5">State</label>
              <input
                type="text"
                value={stateName}
                onChange={(e) => setStateName(e.target.value)}
                placeholder="Karnataka"
                className="w-full px-3.5 py-2.5 rounded-xl bg-[#FFF7FA] dark:bg-[#2D1125] border border-pink-200/80 dark:border-pink-800/70 text-sm focus:outline-none focus:ring-2 focus:ring-[#EC4899]"
              />
            </div>
          </motion.div>
        )}

        {step === 2 && (
          <motion.div
            key="wiz-step-2"
            initial={{ opacity: 0, x: 10 }}
            animate={{ opacity: 1, x: 0 }}
            exit={{ opacity: 0, x: -10 }}
            transition={{ duration: 0.18 }}
            className="grid grid-cols-1 sm:grid-cols-2 gap-4"
          >
            <div>
              <label className="block text-xs font-semibold mb-1.5">Employment Type</label>
              <select
                value={employmentType}
                onChange={(e) => setEmploymentType(e.target.value)}
                className="w-full px-3.5 py-2.5 rounded-xl bg-[#FFF7FA] dark:bg-[#2D1125] border border-pink-200/80 dark:border-pink-800/70 text-sm focus:outline-none focus:ring-2 focus:ring-[#EC4899]"
              >
                <option value="Salaried">Salaried</option>
                <option value="Self-Employed">Self-Employed</option>
                <option value="Business Owner">Business Owner</option>
              </select>
            </div>
            <div>
              <label className="block text-xs font-semibold mb-1.5">Employer or Business Name</label>
              <input
                type="text"
                value={employerName}
                onChange={(e) => setEmployerName(e.target.value)}
                placeholder="e.g. Horizon Tech Pvt Ltd"
                className="w-full px-3.5 py-2.5 rounded-xl bg-[#FFF7FA] dark:bg-[#2D1125] border border-pink-200/80 dark:border-pink-800/70 text-sm focus:outline-none focus:ring-2 focus:ring-[#EC4899]"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold mb-1.5">
                Employment Duration (Months)
              </label>
              <input
                type="number"
                min={0}
                value={employmentDurationMonths}
                onChange={(e) => setEmploymentDurationMonths(Number(e.target.value))}
                className="w-full px-3.5 py-2.5 rounded-xl bg-[#FFF7FA] dark:bg-[#2D1125] border border-pink-200/80 dark:border-pink-800/70 text-sm font-mono-num focus:outline-none focus:ring-2 focus:ring-[#EC4899]"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold mb-1.5">Monthly Income (₹)</label>
              <input
                type="number"
                min={0}
                value={monthlyIncome}
                onChange={(e) => setMonthlyIncome(Number(e.target.value))}
                className="w-full px-3.5 py-2.5 rounded-xl bg-[#FFF7FA] dark:bg-[#2D1125] border border-pink-200/80 dark:border-pink-800/70 text-sm font-mono-num focus:outline-none focus:ring-2 focus:ring-[#EC4899]"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold mb-1.5">Other Monthly Income (₹)</label>
              <input
                type="number"
                min={0}
                value={otherIncome}
                onChange={(e) => setOtherIncome(Number(e.target.value))}
                className="w-full px-3.5 py-2.5 rounded-xl bg-[#FFF7FA] dark:bg-[#2D1125] border border-pink-200/80 dark:border-pink-800/70 text-sm font-mono-num focus:outline-none focus:ring-2 focus:ring-[#EC4899]"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold mb-1.5">Existing Monthly EMIs (₹)</label>
              <input
                type="number"
                min={0}
                value={existingEmis}
                onChange={(e) => setExistingEmis(Number(e.target.value))}
                className="w-full px-3.5 py-2.5 rounded-xl bg-[#FFF7FA] dark:bg-[#2D1125] border border-pink-200/80 dark:border-pink-800/70 text-sm font-mono-num focus:outline-none focus:ring-2 focus:ring-[#EC4899]"
              />
            </div>
          </motion.div>
        )}

        {step === 3 && (
          <motion.div
            key="wiz-step-3"
            initial={{ opacity: 0, x: 10 }}
            animate={{ opacity: 1, x: 0 }}
            exit={{ opacity: 0, x: -10 }}
            transition={{ duration: 0.18 }}
            className="grid grid-cols-1 sm:grid-cols-2 gap-4"
          >
            <div>
              <label className="block text-xs font-semibold mb-1.5">Loan Type</label>
              <select
                value={loanType}
                onChange={(e) => setLoanType(e.target.value)}
                className="w-full px-3.5 py-2.5 rounded-xl bg-[#FFF7FA] dark:bg-[#2D1125] border border-pink-200/80 dark:border-pink-800/70 text-sm focus:outline-none focus:ring-2 focus:ring-[#EC4899]"
              >
                {categories.map((c) => (
                  <option key={c.slug} value={c.slug}>
                    {c.name}
                  </option>
                ))}
              </select>
            </div>
            <div>
              <label className="block text-xs font-semibold mb-1.5">
                Preferred Sample Lender Product (Optional)
              </label>
              <select
                value={productId}
                onChange={(e) => setProductId(e.target.value)}
                className="w-full px-3.5 py-2.5 rounded-xl bg-[#FFF7FA] dark:bg-[#2D1125] border border-pink-200/80 dark:border-pink-800/70 text-sm focus:outline-none focus:ring-2 focus:ring-[#EC4899]"
              >
                <option value="">Any Matching Offer</option>
                {products.map((p) => (
                  <option key={p.id} value={p.id}>
                    {p.title} ({p.interestRateMin}%)
                  </option>
                ))}
              </select>
            </div>
            <div>
              <label className="block text-xs font-semibold mb-1.5">Required Amount (₹)</label>
              <input
                type="number"
                min={10000}
                step={10000}
                value={requestedAmount}
                onChange={(e) => setRequestedAmount(Number(e.target.value))}
                className="w-full px-3.5 py-2.5 rounded-xl bg-[#FFF7FA] dark:bg-[#2D1125] border border-pink-200/80 dark:border-pink-800/70 text-sm font-mono-num focus:outline-none focus:ring-2 focus:ring-[#EC4899]"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold mb-1.5">Preferred Tenure (Months)</label>
              <input
                type="number"
                min={3}
                max={360}
                value={preferredTenureMonths}
                onChange={(e) => setPreferredTenureMonths(Number(e.target.value))}
                className="w-full px-3.5 py-2.5 rounded-xl bg-[#FFF7FA] dark:bg-[#2D1125] border border-pink-200/80 dark:border-pink-800/70 text-sm font-mono-num focus:outline-none focus:ring-2 focus:ring-[#EC4899]"
              />
            </div>
            <div className="sm:col-span-2">
              <label className="block text-xs font-semibold mb-1.5">Loan Purpose</label>
              <input
                type="text"
                value={loanPurpose}
                onChange={(e) => setLoanPurpose(e.target.value)}
                placeholder="e.g. Home renovation, working capital, higher education"
                className="w-full px-3.5 py-2.5 rounded-xl bg-[#FFF7FA] dark:bg-[#2D1125] border border-pink-200/80 dark:border-pink-800/70 text-sm focus:outline-none focus:ring-2 focus:ring-[#EC4899]"
              />
            </div>
          </motion.div>
        )}

        {step === 4 && (
          <motion.div
            key="wiz-step-4"
            initial={{ opacity: 0, x: 10 }}
            animate={{ opacity: 1, x: 0 }}
            exit={{ opacity: 0, x: -10 }}
            transition={{ duration: 0.18 }}
            className="space-y-5"
          >
            <div className="p-4 rounded-2xl bg-amber-50 dark:bg-amber-950/30 border border-amber-200 dark:border-amber-800/60 flex items-start gap-3 text-xs text-amber-900 dark:text-amber-200">
              <ShieldAlert className="w-5 h-5 shrink-0 mt-0.5" />
              <div>
                <strong>Safe Demo Verification Mode:</strong> Never upload real Aadhaar cards, PAN
                numbers, or live bank statements here. Attach sample/placeholder files to test the
                document verification workflow securely without exposing public URLs.
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 items-end">
              <div>
                <label className="block text-xs font-semibold mb-1.5">Document Category</label>
                <select
                  value={selectedDocType}
                  onChange={(e) => setSelectedDocType(e.target.value)}
                  className="w-full px-3.5 py-2.5 rounded-xl bg-[#FFF7FA] dark:bg-[#2D1125] border border-pink-200/80 dark:border-pink-800/70 text-sm focus:outline-none focus:ring-2 focus:ring-[#EC4899]"
                >
                  {DOC_TYPES.map((dt) => (
                    <option key={dt} value={dt}>
                      {dt}
                    </option>
                  ))}
                </select>
              </div>
              <div>
                <label className="block text-xs font-semibold mb-1.5">Select Sample File</label>
                <label className="w-full inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-xl border border-dashed border-[#EC4899] text-xs font-semibold text-[#DB2777] dark:text-[#F472B6] cursor-pointer hover:bg-[#EC4899]/5">
                  <FileUp className="w-4 h-4" />
                  <span>Choose File</span>
                  <input type="file" className="hidden" onChange={handleFileSelect} />
                </label>
              </div>
              <div>
                <button
                  type="button"
                  onClick={addSamplePlaceholderDoc}
                  className="w-full py-2.5 px-4 rounded-xl bg-[#FFF7FA] dark:bg-[#2D1125] border border-pink-200/80 dark:border-pink-800/70 text-xs font-semibold hover:border-[#EC4899]"
                >
                  + Attach Sample Placeholder
                </button>
              </div>
            </div>

            {pendingDocs.length > 0 && (
              <div className="divide-y divide-pink-100 dark:divide-pink-900/60 border border-pink-200/80 dark:border-pink-900/60 rounded-2xl">
                {pendingDocs.map((d, i) => (
                  <div key={`${d.fileName}-${i}`} className="p-3.5 flex items-center justify-between text-xs">
                    <div>
                      <div className="font-semibold text-[#2A0D1E] dark:text-white">{d.docType}</div>
                      <div className="text-[#643B52] dark:text-pink-200/70">
                        {d.fileName} · {(d.fileSizeBytes / 1024).toFixed(1)} KB
                      </div>
                    </div>
                    <button
                      type="button"
                      onClick={() => setPendingDocs((prev) => prev.filter((_, idx) => idx !== i))}
                      className="p-1.5 text-rose-500 hover:bg-rose-50 dark:hover:bg-rose-950/30 rounded-lg"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </div>
                ))}
              </div>
            )}
          </motion.div>
        )}

        {step === 5 && (
          <motion.div
            key="wiz-step-5"
            initial={{ opacity: 0, x: 10 }}
            animate={{ opacity: 1, x: 0 }}
            exit={{ opacity: 0, x: -10 }}
            transition={{ duration: 0.18 }}
            className="space-y-5"
          >
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4 bg-[#FFF7FA] dark:bg-[#160711] rounded-2xl p-5 border border-pink-200/80 dark:border-pink-900/60 text-sm">
              <div>
                <div className="text-xs text-[#643B52] dark:text-pink-200/70">Applicant</div>
                <div className="font-semibold">{applicantName}</div>
                <div className="text-xs text-[#643B52] dark:text-pink-200/70 mt-0.5">
                  {applicantEmail} · {applicantMobile}
                </div>
              </div>
              <div>
                <div className="text-xs text-[#643B52] dark:text-pink-200/70">Employment & Income</div>
                <div className="font-semibold">
                  {employmentType} {employerName ? `· ${employerName}` : ''}
                </div>
                <div className="text-xs font-mono-num text-[#643B52] dark:text-pink-200/70 mt-0.5">
                  Income: {formatINR(monthlyIncome)}/mo · EMIs: {formatINR(existingEmis)}/mo
                </div>
              </div>
              <div>
                <div className="text-xs text-[#643B52] dark:text-pink-200/70">Loan Request</div>
                <div className="font-semibold">
                  {categories.find((c) => c.slug === loanType)?.name || loanType}
                </div>
                <div className="text-xs font-mono-num text-[#DB2777] dark:text-[#F472B6] font-bold mt-0.5">
                  {formatINR(requestedAmount)} for {preferredTenureMonths} months
                </div>
              </div>
              <div>
                <div className="text-xs text-[#643B52] dark:text-pink-200/70">Attached Demo Documents</div>
                <div className="font-semibold">{pendingDocs.length} sample file(s) queued</div>
              </div>
            </div>

            <label className="flex items-start gap-2.5 text-xs text-[#643B52] dark:text-pink-100/80 cursor-pointer">
              <input
                type="checkbox"
                checked={demoConsent}
                onChange={(e) => setDemoConsent(e.target.checked)}
                className="mt-0.5 accent-[#EC4899]"
              />
              <span>
                I understand that 1BANK is a digital marketplace demo environment, no real Aadhaar/PAN
                data should be submitted, and this submission creates a trackable application record
                for evaluation.
              </span>
            </label>
          </motion.div>
        )}
      </AnimatePresence>

      {error && <p className="text-xs text-rose-600 dark:text-rose-400">{error}</p>}

      {/* Navigation */}
      <div className="pt-4 border-t border-pink-100 dark:border-pink-900/60 flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-center gap-2">
          {step > 1 && (
            <button
              type="button"
              onClick={() => setStep((s) => s - 1)}
              className="inline-flex items-center gap-1.5 px-4 py-2.5 rounded-xl border border-pink-200 dark:border-pink-800 text-xs font-semibold"
            >
              <ArrowLeft className="w-3.5 h-3.5" />
              Previous
            </button>
          )}
          <button
            type="button"
            disabled={submitting}
            onClick={() => void handlePersist('Draft')}
            className="px-4 py-2.5 rounded-xl bg-pink-50 dark:bg-[#2D1125] text-xs font-semibold text-[#2A0D1E] dark:text-white hover:bg-pink-100 dark:hover:bg-pink-900/60"
          >
            Save as Draft
          </button>
        </div>

        {step < 5 ? (
          <button
            type="button"
            onClick={() => setStep((s) => s + 1)}
            className="inline-flex items-center gap-1.5 px-5 py-2.5 rounded-xl btn-3d-pink text-white text-xs font-semibold"
          >
            Next Step
            <ArrowRight className="w-3.5 h-3.5" />
          </button>
        ) : (
          <button
            type="button"
            disabled={submitting}
            onClick={() => void handlePersist('Submitted')}
            className="inline-flex items-center gap-2 px-6 py-2.5 rounded-xl bg-gradient-to-r from-[#14B8A6] to-[#0D9488] text-white text-xs font-bold shadow-md shadow-teal-500/25 hover:opacity-95 disabled:opacity-60"
          >
            <CheckCircle2 className="w-4 h-4" />
            {submitting ? 'Submitting...' : 'Submit Application'}
          </button>
        )}
      </div>
    </div>
  );
};
