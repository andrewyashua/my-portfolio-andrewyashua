import React from 'react';
import { VerticalTimeline, VerticalTimelineElement }  from 'react-vertical-timeline-component';
import 'react-vertical-timeline-component/style.min.css';
import { FaGraduationCap, FaBriefcase, FaCode, FaAward, FaExternalLinkAlt } from 'react-icons/fa';

const Timeline = () => {
  // Common style for consistency
  const contentStyle = {
    background: 'rgba(255, 255, 255, 0.9)',
    backdropFilter: 'blur(10px)',
    color: '#1f2937',
    borderTop: '4px solid #4f46e5',
    boxShadow: '0 4px 20px rgba(0,0,0,0.05)',
    borderRadius: '12px'
  };

  const arrowStyle = { borderRight: '7px solid rgba(255, 255, 255, 0.9)' };

  return (
    <section id="journey" className="section" style={{ background: 'var(--gray-50)' }}>
      <div className="container">
        <div className="text-center mb-12">
            <h2 className="section-title">My Journey</h2>
            <p className="text-gray-500 mt-2">Experience, Education & Certifications</p>
        </div>
        
        <VerticalTimeline lineColor="#e5e7eb">
          
          {/* LATEST WORK */}
          <VerticalTimelineElement
            className="vertical-timeline-element--work"
            contentStyle={{...contentStyle, borderTop: '4px solid #4f46e5'}}
            contentArrowStyle={arrowStyle}
            date="2024 - Present"
            iconStyle={{ background: '#4f46e5', color: '#fff' }}
            icon={<FaCode />}
          >
            <h3 className="text-xl font-bold">Software Developer</h3>
            <h4 className="text-sm text-indigo-600 font-semibold mb-2">Abuja, Nigeria</h4>
            <p className="text-gray-600 text-sm">
              Specializing in React, Web Development, and building responsive applications. 
              Focusing on component reusability and clean architecture.
            </p>
          </VerticalTimelineElement>


          {/* CERTIFICATE: Responsive Web Design */}
<VerticalTimelineElement
  className="vertical-timeline-element--education"
  contentStyle={{...contentStyle, borderTop: '4px solid #8b5cf6'}}
  contentArrowStyle={arrowStyle}
  date="2024"
  iconStyle={{ background: '#8b5cf6', color: '#fff' }}
  icon={<FaAward />}  
>
  <h3 className="text-lg font-bold">Responsive Web Design</h3>
  <h4 className="text-sm text-purple-600 font-semibold">FreeCodeCamp Certification</h4>
  <p className="text-gray-600 text-sm">
    Learned to build responsive websites with HTML5, CSS3, Flexbox, Grid, and applied best practices for modern web design.
  </p>
  <a href="https://www.freecodecamp.org/certification/andrewyashua/responsive-web-design" 
     target="_blank" 
     rel="noreferrer"
     className="inline-flex items-center mt-4 text-sm font-medium text-purple-600 hover:text-purple-800 transition-colors">
     View Credential <FaExternalLinkAlt className="ml-1 text-xs" />
  </a>
</VerticalTimelineElement>


          {/* CERTIFICATE: Front End */}
          <VerticalTimelineElement
            className="vertical-timeline-element--education"
            contentStyle={{...contentStyle, borderTop: '4px solid #8b5cf6'}}
            contentArrowStyle={arrowStyle}
            date="2024"
            iconStyle={{ background: '#8b5cf6', color: '#fff' }}
            icon={<FaAward />}
          >
            <div className="flex justify-between items-start">
                <div>
                    <h3 className="text-lg font-bold">Front End Development Libraries</h3>
                    <h4 className="text-sm text-purple-600 font-semibold">FreeCodeCamp Certification</h4>
                </div>
                {/* Visual Cue that this is a certificate */}
                <div className="bg-purple-100 text-purple-700 p-2 rounded-full">
                    <FaAward />
                </div>
            </div>
            <p className="text-gray-600 text-sm mt-2">
              Mastered React, Redux, Sass, and Bootstrap. Built 5 major projects to verify skills.
            </p>
            <a href="https://www.freecodecamp.org/certification/andrewyashua/front-end-development-libraries" 
               target="_blank" 
               rel="noreferrer"
               className="inline-flex items-center mt-4 text-sm font-medium text-purple-600 hover:text-purple-800 transition-colors">
               View Credential <FaExternalLinkAlt className="ml-1 text-xs" />
            </a>
          </VerticalTimelineElement>

          {/* CERTIFICATE: JS Algorithms */}
          <VerticalTimelineElement
            className="vertical-timeline-element--education"
            contentStyle={{...contentStyle, borderTop: '4px solid #8b5cf6'}}
            contentArrowStyle={arrowStyle}
            date="2024"
            iconStyle={{ background: '#8b5cf6', color: '#fff' }}
            icon={<FaAward />}
          >
            <h3 className="text-lg font-bold">JavaScript Algorithms & Data Structures</h3>
            <h4 className="text-sm text-purple-600 font-semibold">FreeCodeCamp Certification</h4>
            <p className="text-gray-600 text-sm">
              Solved complex algorithmic challenges using Functional Programming and OOP concepts.
            </p>
            <a href="https://www.freecodecamp.org/certification/andrewyashua/javascript-algorithms-and-data-structures-v8" 
               target="_blank" 
               rel="noreferrer"
               className="inline-flex items-center mt-4 text-sm font-medium text-purple-600 hover:text-purple-800 transition-colors">
               View Credential <FaExternalLinkAlt className="ml-1 text-xs" />
            </a>
          </VerticalTimelineElement>

          {/* UNIVERSITY */}
          <VerticalTimelineElement
            className="vertical-timeline-element--education"
            contentStyle={{...contentStyle, borderTop: '4px solid #ec4899'}}
            contentArrowStyle={arrowStyle}
            date="2020 - 2024"
            iconStyle={{ background: '#ec4899', color: '#fff' }}
            icon={<FaGraduationCap />}
          >
            <h3 className="text-lg font-bold">Education & Learning</h3>
<h4 className="text-sm text-pink-600 font-semibold">Software Development Path</h4>
<p className="text-gray-600 text-sm">
  Actively learning web and software development through coding projects, tutorials, and practical experience.
</p>

          </VerticalTimelineElement>

          <VerticalTimelineElement
            iconStyle={{ background: '#10b981', color: '#fff' }}
            icon={<FaBriefcase />}
          />
        </VerticalTimeline>
      </div>
    </section>
  );
};

export default Timeline;