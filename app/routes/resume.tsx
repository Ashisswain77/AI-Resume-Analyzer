import {Link, useNavigate, useParams} from 'react-router';
import {useState, useEffect} from 'react';
import {usePuterStore} from '~/lib/puter';
import Summary from '~/components/Summary';
import Details from '~/components/Details';
import ATS from '~/components/ATS';

// Import Feedback interface
interface Tip {
  type: "good" | "improve";
  tip: string;
  explanation: string;
}

interface CategoryData {
  score: number;
  tips: Tip[];
}

interface Feedback {
  toneAndStyle: CategoryData;
  content: CategoryData;
  structure: CategoryData;
  skills: CategoryData;
  overallScore: number;
  ATS: {
    score: number;
    tips: any[];
  };
}

export const meta = () => [
  { title: 'Resumind | Review' },
  { name: 'description', content: 'Detailed overview of your resume' },
];


const resume = () => {
  const {auth, isLoading, fs, kv} = usePuterStore();
  const {id} = useParams();
  const [imageUrl, setImageUrl] = useState('');
  const [resumeUrl, setResumeUrl] = useState('');
  const [feedback, setFeedback] = useState<Feedback | null>(null);
  const navigate = useNavigate();

  useEffect(() => {
    if (!isLoading && !auth.isAuthenticated) {
      navigate(`/auth?next=/resume/${id}`);
    }
  }, [isLoading]);

  useEffect( () => {
    const loadResume = async () => {
      const resume = await kv.get(`resume:${id}`);

      if(!resume) return;

      const data: any = JSON.parse(resume);

      const resumeBlob = await fs.read( data.resumePath);
      if (!resumeBlob) return;

      const pdfBlob = new Blob( [resumeBlob], {type:  'application/pdf' });
      const resumeUrl= URL.createObjectURL( pdfBlob);
      setResumeUrl(resumeUrl);

      const imageBlob = await fs.read( data.imagePath);
      if (!imageBlob) return;

      const imageUrl = URL.createObjectURL(imageBlob);
      setImageUrl( imageUrl);

      setFeedback(data.feedback);
      console.log({resumeUrl, imageUrl, feedback: data.feedback});
    }

    loadResume();

  }, [id])

    return (
        <main className="bg-gradient min-h-screen relative overflow-hidden">
          {/* Decorative background elements */}
          <div className="absolute top-[-10%] left-[-10%] w-[40%] h-[40%] bg-blue-400/20 rounded-full blur-[120px] -z-10 pointer-events-none"></div>
          <div className="absolute bottom-[10%] right-[-5%] w-[30%] h-[30%] bg-pink-400/20 rounded-full blur-[100px] -z-10 pointer-events-none"></div>
          
          <nav className="fixed top-6 left-6 z-50">
            <Link to="/" className="glass-panel flex flex-row items-center gap-3 px-6 py-3 rounded-full hover-scale shadow-lg">
              <img src="/icons/back.svg" alt="back" className="w-4 h-4" />
              <span className="text-gray-800 text-sm font-bold tracking-wide uppercase">Back To Home</span>
            </Link>
          </nav>
          
          <div className="flex flex-col lg:flex-row w-full max-w-[1600px] mx-auto pt-24 px-6 gap-8 pb-12">
            <section className="lg:w-5/12 xl:w-1/3 flex justify-center lg:sticky lg:top-24 h-fit">
              {imageUrl && resumeUrl && (
                <div className="animate-in fade-in slide-in-from-left-8 duration-1000 w-full glass-panel p-2 hover:shadow-2xl transition-all">
                  <a href={resumeUrl} target="_blank" rel="noopener noreferrer">
                    <img src={imageUrl}
                         className="w-full h-auto object-contain rounded-xl border border-gray-100 shadow-inner"
                         title="resume"
                    />
                  </a>
                </div>
              )}
            </section>
            
            <section className="lg:w-7/12 xl:w-2/3 flex flex-col gap-6">
              <div className="animate-in fade-in slide-in-from-bottom-8 duration-700 mb-2">
                <h2 className="text-3xl sm:text-4xl md:text-5xl text-gray-900 font-extrabold tracking-tight text-gradient mb-2">Resume Review</h2>
                <p className="text-base sm:text-lg text-gray-500">Detailed AI analysis of your submission</p>
              </div>
              {feedback ? (
                <div className="flex flex-col gap-6 animate-in fade-in duration-1000">
                  <Summary feedback={feedback} />
                  <ATS score={feedback.ATS.score || 0} suggestions={feedback.ATS.tips || []} />
                  <Details feedback={feedback} />
                </div>
              ): (
                <img src="/images/resume-scan-2.gif" alt="scan" className="w-full" />
              )}
            </section>
          </div>
        </main>
    );
};

export default resume;
