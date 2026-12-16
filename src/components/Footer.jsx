import Link from 'next/link';
import { Container } from '@/components/Container';
import { NavLink } from '@/components/NavLink';
const baseUrl = process.env.NEXT_PUBLIC_FRONTEND_URL;
const logoSrc = baseUrl ? `${baseUrl}/darkLogo.png` : '/darkLogo.png';

export function Footer({isHome}) {
  isHome = false;
  return (
    isHome ?
    <footer style={{ backgroundColor: '#161716' }} className='max-w-7xl mx-auto'>
      <Container>
        <div className="py-20">
          <img 
            src={logoSrc} 
            className="mx-auto w-16 h-16 text-center mb-8" 
            alt="CTFGuide Logo" 
          />
          <nav className="mt-10 grid grid-cols-2 md:grid-cols-4 gap-x-12 gap-y-10 text-sm text-slate-300" aria-label="footer navigation">
            <div>
              <h3 className="font-bold text-white text-sm mb-4 uppercase tracking-wider">Platform</h3>
              <ul className="space-y-3 list-none pl-0">
                <li><NavLink className="hover:text-white transition-colors" href="../terms-of-service">Terms of Service</NavLink></li>
                <li><NavLink className="hover:text-white transition-colors" href="../privacy-policy">Privacy Policy</NavLink></li>
                <li><NavLink className="hover:text-white transition-colors" href="https://status.ctfguide.com/">Status</NavLink></li>
                <li><NavLink className="hover:text-white transition-colors" href="../careers">Careers</NavLink></li>
              </ul>
            </div>

            <div>
              <h3 className="font-bold text-white text-sm mb-4 uppercase tracking-wider">Articles</h3>
              <ul className="space-y-3 list-none pl-0">
                <li><NavLink className="hover:text-white transition-colors" href="/blog/best-ctf-learning-platform">The best place to learn CTF</NavLink></li>
                <li><NavLink className="hover:text-white transition-colors" href="/blog/ctflearn-alternative">Best Alternative to CTFLearn</NavLink></li>
                <li><NavLink className="hover:text-white transition-colors" href="/blog/picoctf-vs-ctfguide">CTFGuide vs CTFLearn</NavLink></li>
                <li><NavLink className="hover:text-white transition-colors" href="/blog/overthewire-alternative">Best Alternative to OverTheWire</NavLink></li>
              </ul>
            </div>

            <div>
              <h3 className="font-bold text-white text-sm mb-4 uppercase tracking-wider">Resources</h3>
              <ul className="space-y-3 list-none pl-0">
                <li><NavLink className="hover:text-white transition-colors" href="/getting-started">Getting Started Guide</NavLink></li>
                <li><NavLink className="hover:text-white transition-colors" href="/tutorials">CTF Tutorials</NavLink></li>
                <li><NavLink className="hover:text-white transition-colors" href="/challenges">Practice Challenges</NavLink></li>
                <li><NavLink className="hover:text-white transition-colors" href="/community">Community</NavLink></li>
              </ul>
            </div>

            <div>
              <h3 className="font-bold text-white text-sm mb-4 uppercase tracking-wider">Compare</h3>
              <ul className="space-y-3 list-none pl-0">
                <li><NavLink className="hover:text-white transition-colors" href="/vs/hackthebox">CTFGuide vs HackTheBox</NavLink></li>
                <li><NavLink className="hover:text-white transition-colors" href="/vs/tryhackme">CTFGuide vs TryHackMe</NavLink></li>
                <li><NavLink className="hover:text-white transition-colors" href="/vs/vulnhub">CTFGuide vs VulnHub</NavLink></li>
                <li><NavLink className="hover:text-white transition-colors" href="/vs/rootme">CTFGuide vs Root Me</NavLink></li>
              </ul>
            </div>
          </nav>
        </div>
        <div className="mx-auto flex max-w-4xl flex-col items-center border-t border-neutral-700 py-10 sm:flex-row-reverse sm:justify-between">
          <div className="flex gap-x-8">
            <Link
              href="https://discord.gg/q3hgRBvgkX"
              className="group"
              aria-label="ctfguideapp on Discord"
            >
              <svg
                aria-hidden="true"
                className="h-6 w-6 fill-white group-hover:fill-[#5865F2]"
                xmlns="http://www.w3.org/2000/svg"
                viewBox="0 0 640 512"
              >
                <path d="M524.531,69.836a1.5,1.5,0,0,0-.764-.7A485.065,485.065,0,0,0,404.081,32.03a1.816,1.816,0,0,0-1.923.91,337.461,337.461,0,0,0-14.9,30.6,447.848,447.848,0,0,0-134.426,0,309.541,309.541,0,0,0-15.135-30.6,1.89,1.89,0,0,0-1.924-.91A483.689,483.689,0,0,0,116.085,69.137a1.712,1.712,0,0,0-.788.676C39.068,183.651,18.186,294.69,28.43,404.354a2.016,2.016,0,0,0,.765,1.375A487.666,487.666,0,0,0,176.02,479.918a1.9,1.9,0,0,0,2.063-.676A348.2,348.2,0,0,0,208.12,430.4a1.86,1.86,0,0,0-1.019-2.588,321.173,321.173,0,0,1-45.868-21.853,1.885,1.885,0,0,1-.185-3.126c3.082-2.309,6.166-4.711,9.109-7.137a1.819,1.819,0,0,1,1.9-.256c96.229,43.917,200.41,43.917,295.5,0a1.812,1.812,0,0,1,1.924.233c2.944,2.426,6.027,4.851,9.132,7.16a1.884,1.884,0,0,1-.162,3.126,301.407,301.407,0,0,1-45.89,21.83,1.875,1.875,0,0,0-1,2.611,391.055,391.055,0,0,0,30.014,48.815,1.864,1.864,0,0,0,2.063.7A486.048,486.048,0,0,0,610.7,405.729a1.882,1.882,0,0,0,.765-1.352C623.729,277.594,590.933,167.465,524.531,69.836ZM222.491,337.58c-28.972,0-52.844-26.587-52.844-59.239S193.056,219.1,222.491,219.1c29.665,0,53.306,26.82,52.843,59.239C275.334,310.993,251.924,337.58,222.491,337.58Zm195.38,0c-28.971,0-52.843-26.587-52.843-59.239S388.437,219.1,417.871,219.1c29.667,0,53.307,26.82,52.844,59.239C470.715,310.993,447.538,337.58,417.871,337.58Z"/>
              </svg>
            </Link>
            <Link
              href="https://www.linkedin.com/company/ctfguide"
              className="group"
              aria-label="ctfguideapp on Linkedin"
            >
              <svg 
                aria-hidden="true"
                className="h-6 w-6 fill-white group-hover:fill-[#3b82f6]"
                xmlns="http://www.w3.org/2000/svg"
                viewBox="0 0 448 512"
              >
                <path d="M416 32H31.9C14.3 32 0 46.5 0 64.3v383.4C0 465.5 14.3 480 31.9 480H416c17.6 0 32-14.5 32-32.3V64.3c0-17.8-14.4-32.3-32-32.3zM135.4 416H69V202.2h66.5V416zm-33.2-243c-21.3 0-38.5-17.3-38.5-38.5S80.9 96 102.2 96c21.2 0 38.5 17.3 38.5 38.5 0 21.3-17.2 38.5-38.5 38.5zm282.1 243h-66.4V312c0-24.8-.5-56.7-34.5-56.7-34.6 0-39.9 27-39.9 54.9V416h-66.4V202.2h63.7v29.2h.9c8.9-16.8 30.6-34.5 62.9-34.5 67.2 0 79.7 44.3 79.7 101.9V416z"/>
              </svg>
            </Link>
         
            <Link
              href="https://github.com/ctfguide-tech"
              className="group"
              aria-label="ctfguide-tech on GitHub"
            >
              <svg
                aria-hidden="true"
                className="h-6 w-6 fill-white group-hover:fill-black"
              >
                <path d="M12 2C6.477 2 2 6.484 2 12.017c0 4.425 2.865 8.18 6.839 9.504.5.092.682-.217.682-.483 0-.237-.008-.868-.013-1.703-2.782.605-3.369-1.343-3.369-1.343-.454-1.158-1.11-1.466-1.11-1.466-.908-.62.069-.608.069-.608 1.003.07 1.531 1.032 1.531 1.032.892 1.53 2.341 1.088 2.91.832.092-.647.35-1.088.636-1.338-2.22-.253-4.555-1.113-4.555-4.951 0-1.093.39-1.988 1.029-2.688-.103-.253-.446-1.272.098-2.65 0 0 .84-.27 2.75 1.026A9.564 9.564 0 0 1 12 6.844a9.59 9.59 0 0 1 2.504.337c1.909-1.296 2.747-1.027 2.747-1.027.546 1.379.202 2.398.1 2.651.64.7 1.028 1.595 1.028 2.688 0 3.848-2.339 4.695-4.566 4.943.359.309.678.92.678 1.855 0 1.338-.012 2.419-.012 2.747 0 .268.18.58.688.482A10.02 10.02 0 0 0 22 12.017C22 6.484 17.522 2 12 2Z" />
              </svg>
            </Link>

            <Link
            href ="https://x.com/ctfguideapp"
            aria-label = "ctfguideapp on X"
            >
            <svg className="h-6 w-6 fill-white hover:fill-black" aria-hidden="true" xmlns="http://www.w3.org/2000/svg" viewBox="0 0 50 50" width="100" ><path fill="white" d="M 5.9199219 6 L 20.582031 27.375 L 6.2304688 44 L 9.4101562 44 L 21.986328 29.421875 L 31.986328 44 L 44 44 L 28.681641 21.669922 L 42.199219 6 L 39.029297 6 L 27.275391 19.617188 L 17.933594 6 L 5.9199219 6 z M 9.7167969 8 L 16.880859 8 L 40.203125 42 L 33.039062 42 L 9.7167969 8 z"/>
            
            </svg>

            
            </Link>
          </div>
          <p className="mt-6 text-sm text-slate-400 sm:mt-0">
            Copyright &copy; {new Date().getFullYear()} CTFGuide Corporation. All rights
            reserved.
          </p>
        </div>
      </Container>
    </footer>
    :
    <>
    <footer style={{ backgroundColor: '#161716' }}>
    <Container>
      <div className="py-16">
        <img src={logoSrc} alt="CTFGuide Logo" className="mx-auto w-14 text-center" />
        <nav className="mt-4 text-sm" aria-label="quick links">
          <div className="-my-1 flex place-content-center gap-x-6">
            <NavLink href="../terms-of-service">Terms of Service</NavLink>
            <NavLink href="../privacy-policy">Privacy Policy</NavLink>
            <NavLink href="https://status.ctfguide.com/">Status</NavLink>
            <NavLink href="../careers">Careers</NavLink>
    
          </div>

        
        </nav>
      </div>
      <div className="mx-auto flex max-w-4xl flex-col items-center border-t border-slate-400/10 py-10 sm:flex-row-reverse sm:justify-between">
        <div className="flex gap-x-6">
          <Link
            href="https://discord.gg/q3hgRBvgkX"
            className="group"
            aria-label="ctfguideapp on Discord"
          >
            <svg
              aria-hidden="true"
              className="h-6 w-6 fill-white group-hover:fill-[#5865F2]"
              xmlns="http://www.w3.org/2000/svg"
              viewBox="0 0 640 512"
            >
              <path d="M524.531,69.836a1.5,1.5,0,0,0-.764-.7A485.065,485.065,0,0,0,404.081,32.03a1.816,1.816,0,0,0-1.923.91,337.461,337.461,0,0,0-14.9,30.6,447.848,447.848,0,0,0-134.426,0,309.541,309.541,0,0,0-15.135-30.6,1.89,1.89,0,0,0-1.924-.91A483.689,483.689,0,0,0,116.085,69.137a1.712,1.712,0,0,0-.788.676C39.068,183.651,18.186,294.69,28.43,404.354a2.016,2.016,0,0,0,.765,1.375A487.666,487.666,0,0,0,176.02,479.918a1.9,1.9,0,0,0,2.063-.676A348.2,348.2,0,0,0,208.12,430.4a1.86,1.86,0,0,0-1.019-2.588,321.173,321.173,0,0,1-45.868-21.853,1.885,1.885,0,0,1-.185-3.126c3.082-2.309,6.166-4.711,9.109-7.137a1.819,1.819,0,0,1,1.9-.256c96.229,43.917,200.41,43.917,295.5,0a1.812,1.812,0,0,1,1.924.233c2.944,2.426,6.027,4.851,9.132,7.16a1.884,1.884,0,0,1-.162,3.126,301.407,301.407,0,0,1-45.89,21.83,1.875,1.875,0,0,0-1,2.611,391.055,391.055,0,0,0,30.014,48.815,1.864,1.864,0,0,0,2.063.7A486.048,486.048,0,0,0,610.7,405.729a1.882,1.882,0,0,0,.765-1.352C623.729,277.594,590.933,167.465,524.531,69.836ZM222.491,337.58c-28.972,0-52.844-26.587-52.844-59.239S193.056,219.1,222.491,219.1c29.665,0,53.306,26.82,52.843,59.239C275.334,310.993,251.924,337.58,222.491,337.58Zm195.38,0c-28.971,0-52.843-26.587-52.843-59.239S388.437,219.1,417.871,219.1c29.667,0,53.307,26.82,52.844,59.239C470.715,310.993,447.538,337.58,417.871,337.58Z"/>
            </svg>
          </Link>
          <Link
            href="https://www.linkedin.com/company/ctfguide"
            className="group"
            aria-label="ctfguideapp on Linkedin"
          >
            <svg 
              aria-hidden="true"
              className="h-6 w-6 fill-white group-hover:fill-[#3b82f6]"
              xmlns="http://www.w3.org/2000/svg"
              viewBox="0 0 448 512"
            >
              <path d="M416 32H31.9C14.3 32 0 46.5 0 64.3v383.4C0 465.5 14.3 480 31.9 480H416c17.6 0 32-14.5 32-32.3V64.3c0-17.8-14.4-32.3-32-32.3zM135.4 416H69V202.2h66.5V416zm-33.2-243c-21.3 0-38.5-17.3-38.5-38.5S80.9 96 102.2 96c21.2 0 38.5 17.3 38.5 38.5 0 21.3-17.2 38.5-38.5 38.5zm282.1 243h-66.4V312c0-24.8-.5-56.7-34.5-56.7-34.6 0-39.9 27-39.9 54.9V416h-66.4V202.2h63.7v29.2h.9c8.9-16.8 30.6-34.5 62.9-34.5 67.2 0 79.7 44.3 79.7 101.9V416z"/>
            </svg>
          </Link>
       
          <Link
            href="https://github.com/ctfguide-tech"
            className="group"
            aria-label="ctfguide-tech on GitHub"
          >
            <svg
              aria-hidden="true"
              className="h-6 w-6 fill-white group-hover:fill-black"
            >
              <path d="M12 2C6.477 2 2 6.484 2 12.017c0 4.425 2.865 8.18 6.839 9.504.5.092.682-.217.682-.483 0-.237-.008-.868-.013-1.703-2.782.605-3.369-1.343-3.369-1.343-.454-1.158-1.11-1.466-1.11-1.466-.908-.62.069-.608.069-.608 1.003.07 1.531 1.032 1.531 1.032.892 1.53 2.341 1.088 2.91.832.092-.647.35-1.088.636-1.338-2.22-.253-4.555-1.113-4.555-4.951 0-1.093.39-1.988 1.029-2.688-.103-.253-.446-1.272.098-2.65 0 0 .84-.27 2.75 1.026A9.564 9.564 0 0 1 12 6.844a9.59 9.59 0 0 1 2.504.337c1.909-1.296 2.747-1.027 2.747-1.027.546 1.379.202 2.398.1 2.651.64.7 1.028 1.595 1.028 2.688 0 3.848-2.339 4.695-4.566 4.943.359.309.678.92.678 1.855 0 1.338-.012 2.419-.012 2.747 0 .268.18.58.688.482A10.02 10.02 0 0 0 22 12.017C22 6.484 17.522 2 12 2Z" />
            </svg>
          </Link>

          <Link
          href ="https://x.com/ctfguideapp"
          aria-label = "ctfguideapp on X"
          >
          <svg className="h-6 w-6 fill-white hover:fill-black" aria-hidden="true" xmlns="http://www.w3.org/2000/svg" viewBox="0 0 50 50" width="100" ><path fill="white" d="M 5.9199219 6 L 20.582031 27.375 L 6.2304688 44 L 9.4101562 44 L 21.986328 29.421875 L 31.986328 44 L 44 44 L 28.681641 21.669922 L 42.199219 6 L 39.029297 6 L 27.275391 19.617188 L 17.933594 6 L 5.9199219 6 z M 9.7167969 8 L 16.880859 8 L 40.203125 42 L 33.039062 42 L 9.7167969 8 z"/>
          
          </svg>

          
          </Link>
        </div>
        <p className="mt-6 text-sm text-white sm:mt-0">
          Copyright &copy; {new Date().getFullYear()} CTFGuide Corporation. All rights
          reserved. <br></br>
          <span className="text-xs text-white">
          Supported by <a href="https://psuwebdev.org/" className="text-blue-400 hover:text-blue-300">PSU Web Development Club</a>, <a href="https://bullmontcapital.com/" className="text-white hover:text-gray-300">Bullmont Capital</a>, and <a href="https://www.psu.edu/" className="text-white hover:text-gray-300">Penn State University</a>.

          </span>
        </p>
      </div>
    </Container>
  </footer>
  </>
  )
}
