import React from 'react';
import { VerticalTimeline, VerticalTimelineElement }  from 'react-vertical-timeline-component';
import 'react-vertical-timeline-component/style.min.css';
import { FaGraduationCap, FaBriefcase, FaCode, FaStar } from 'react-icons/fa';

const Timeline = () => {
  return (
    <section id="experience" className="section" style={{ background: 'transparent' }}>
      <div className="container">
        <h2 className="section-title text-center">My Journey</h2>
        
        <VerticalTimeline lineColor="#4f46e5">
          
          {/* Item 1: Latest */}
          <VerticalTimelineElement
            className="vertical-timeline-element--work"
            contentStyle={{ background: '#fff', color: '#1f2937', borderTop: '4px solid #4f46e5', boxShadow: '0 4px 10px rgba(0,0,0,0.1)' }}
            contentArrowStyle={{ borderRight: '7px solid  #fff' }}
            date="2024 - Present"
            iconStyle={{ background: '#4f46e5', color: '#fff' }}
            icon={<FaCode />}
          >
            <h3 className="vertical-timeline-element-title">Software Developer</h3>
            <h4 className="vertical-timeline-element-subtitle">Abuja, Nigeria</h4>
            <p>
              Specializing in React, Web Development, and building responsive applications.
            </p>
          </VerticalTimelineElement>

          {/* Item 2: FreeCodeCamp */}
          <VerticalTimelineElement
            className="vertical-timeline-element--education"
            contentStyle={{ background: '#fff', color: '#1f2937', boxShadow: '0 4px 10px rgba(0,0,0,0.1)' }}
            contentArrowStyle={{ borderRight: '7px solid  #fff' }}
            date="2024"
            iconStyle={{ background: '#8b5cf6', color: '#fff' }}
            icon={<FaStar />}
          >
            <h3 className="vertical-timeline-element-title">Frontend Certification</h3>
            <h4 className="vertical-timeline-element-subtitle">FreeCodeCamp</h4>
            <p>
              Mastered HTML, CSS, JavaScript Algorithms, and Front End Libraries (React, Redux).
            </p>
          </VerticalTimelineElement>

          {/* Item 3: Education Start */}
          <VerticalTimelineElement
            className="vertical-timeline-element--education"
            contentStyle={{ background: '#fff', color: '#1f2937', boxShadow: '0 4px 10px rgba(0,0,0,0.1)' }}
            date="2020 - 2024"
            iconStyle={{ background: '#ec4899', color: '#fff' }}
            icon={<FaGraduationCap />}
          >
            <h3 className="vertical-timeline-element-title">University Education</h3>
            <p>
              Laid the foundation for critical thinking and problem-solving.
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