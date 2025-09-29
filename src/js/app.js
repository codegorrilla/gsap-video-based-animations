console.clear();

import '../scss/app.scss';
import gsap from 'gsap';
import Draggable from 'gsap/dist/Draggable';
import MorphSVGPlugin from 'gsap/dist/MorphSVGPlugin';
import ScrollTrigger from 'gsap/dist/ScrollTrigger';
import SplitText from 'gsap/dist/SplitText';
import MotionPathPlugin from 'gsap/dist/MotionPathPlugin';

gsap.registerPlugin(
	Draggable,
	MorphSVGPlugin,
	ScrollTrigger,
	SplitText,
	MotionPathPlugin
);

const dragBox = document.getElementById('drag-box');
const videoPlayer = document.getElementById('video-player');
const dragContainer = document.querySelector('.drag-container');
const path = document.getElementById('play-pause-path');
const heroTitle = document.getElementById('hero-title');
const splitTitle = document.querySelector('.red-section--title');
const splitCaption = document.querySelector('.split-red--text');
const splitContent = document.querySelector('.red');
const maskedVideo = document.querySelector('.masked-video--wrapper');
const maskedVideoPlayer = document.querySelector('.masked-video--player');

//Play state: A triangle
const playPath = 'M20 15 L45 30 L20 45 Z';

//Pause state: two vertical bars
const pausePath = 'M15 15 H25 V45 H15 Z M35 15 H45 V45 H35 Z';

//Prevent the video from playing before the first interaction
videoPlayer.pause();

Draggable.create(dragBox, {
	type: 'x,y', //Allow dragging on both x and y axes
	bounds: dragContainer, //Constrain dragging to the parent container

	onDrag: () => {
		gsap.to(videoPlayer, {
			mixBlendMode: 'soft-light',
			onUpdate: () => {
				videoPlayer.pause();
			},
		});

		//Morphing to play button
		gsap.to(path, {
			morphSVG: playPath,
			duration: 0.3,
			ease: 'power2.inOut',
		});

		gsap.to(dragBox, {
			width: 60,
			borderRadius: '50%',
			ease: 'power3.out',
		});
	},

	onDragEnd: () => {
		//Hide the drag box
		// gsap.to(dragBox, {
		// 	opacity: 0,
		// 	duration: 0.5,
		// 	onComplete: () => {
		// 		dragBox.style.display = 'none';
		// 	},
		// });

		//Show the video and play it
		// gsap.set(videoPlayer, {
		// 	display: 'block',
		// 	opacity: 0,
		// 	scale: 0.8,
		// });

		gsap.to(videoPlayer, {
			opacity: 1,
			scale: 0.6,
			mixBlendMode: 'normal',
			duration: 1,
			onComplete: () => {
				videoPlayer.play();
				//unComment to unmute the video
				//videoPlayer.muted = false;
			},
		});

		//Morphing to pause button
		gsap.to(path, {
			morphSVG: pausePath,
			duration: 0.3,
			ease: 'power2.inOut',
		});

		gsap.to(dragBox, {
			width: 100,
			height: 60,
			borderRadius: '50px',
			ease: 'power3.out',
		});

		gsap.to(heroTitle, {
			yPercent: '20%',
			fontSize: '12rem',
			fontWeight: '500',
			color: 'red',
			ease: 'power1.in',
		});
	},
});

//ScrollTrigger sequences
const tl = gsap.timeline();

tl.to(videoPlayer, {
	//scaling down and fading out the video window on scrolling to 2nd section
	scale: 0.6,
	opacity: 0.5,
	scrollTrigger: {
		trigger: splitContent,
		scrub: true,
		//snap: true,
	},
});

gsap.set([splitTitle, splitCaption], {
	opacity: 1,
});

gsap.set(maskedVideo, { y: -100, opacity: 0 });

//SplitText initiation
const splitRedTitle = new SplitText(splitTitle, {
	type: 'chars',
	mask: 'chars',
	charsClass: 'chars++',
});

const splitRedCaption = new SplitText(splitCaption, {
	type: 'chars, lines',
	mask: 'chars,lines',
	linesClass: 'lines++',
});

//new timeline containing splitText and video bar animation for the 2nd section
const splitTextTl = gsap.timeline({
	scrollTrigger: {
		trigger: splitContent,
		pin: true,
		scrub: 1,
		markers: true,
		start: 'top 0%',
		end: '+=500',
		// snap: {
		// 	snapTo: 'labels',
		// 	duration: { min: 0.2, max: 3 },
		// 	delay: 5,
		// 	ease: 'power1.inOut',
		// },
		toggleActions: 'none reset reverse none',
	},
});

// splitTextTl
// 	.addLabel('showVideo')
// 	.to(maskedVideo, {
// 		opacity: 0.5,
// 	})
// 	.addLabel('end');

splitTextTl
	.from(splitRedTitle.chars, {
		xPercent: -200,
		stagger: 0.12,
		duration: 4,
		opacity: 0,
		ease: 'circ.out',
	})
	.to(
		maskedVideo,
		{
			y: 0,
			opacity: 1,
			duration: 3,
			ease: 'bounce.in',
		},
		'-=.3'
	)
	.from(
		[splitRedCaption.chars, splitRedCaption.lines],
		{
			y: gsap.utils.random(-200, 200),
			ease: 'power1.out',
			duration: 3,
			opacity: 0,
			stagger: 0.16,
		},
		'-=.2'
	)
	.to(maskedVideo, {
		width: `${splitTitle.offsetWidth / 2}`,
		xPercent: -20,
		borderRadius: 80,
		transformOrigin: 'left center',
		duration: 3,
		delay: 1,
		ease: 'back.out',
		onComplete: () => {
			maskedVideoPlayer.play(); //play video
		},
		onReverseComplete: () => {
			maskedVideoPlayer.pause(); //pause video on reverse Scroll
			console.log('Stopped playing video');
		},
	});

//Animations for salmon section
const dragger = document.getElementById('dragger');
const motionPath = document.getElementById('motion-path');
const salmonVideoPlayer = document.getElementById('video-player--salmon');

//Ensure the video is paused initially
salmonVideoPlayer.pause();

//Create a GSAP tween for the dragger that travels along the path
const motionTween = gsap.to(dragger, {
	motionPath: {
		path: motionPath,
		align: motionPath,
		alignOrigin: [0.5, 0.5],
	},
	paused: true, //Pause the tween, it will be controlled by Draggable
	ease: 'power1.inOut',
});

// Create a Draggable instance for the circle
Draggable.create(dragger, {
	type: 'x,y',
	onPress: function () {
		// Stop any potential momentum from previous drags
		gsap.killTweensOf(dragger);
	},
	onDrag: function () {
		// Get the current distance and normalize it to a progress value (0-1)
		const pathLength = motionPath.getTotalLength();
		const startPoint = motionPath.getPointAtLength(0);
		const draggerPosition = {
			x: parseFloat(dragger.getAttribute('cx')) + this.x,
			y: parseFloat(dragger.getAttribute('cy')) + this.y,
		};
		const distance = Math.sqrt(
			Math.pow(draggerPosition.x - startPoint.x, 2) +
				Math.pow(draggerPosition.y - startPoint.y, 2)
		);
		const progress = Math.min(1, distance / pathLength);

		// Update the motionTween's progress
		motionTween.progress(progress);
	},
	onDragEnd: function () {
		// Use a timeline for sequencing the end animation
		const salmonTl = gsap.timeline();

		// Check if the dragger is near the end of the path
		const progress = motionTween.progress();
		if (progress > 0.95) {
			// Check for a value near 1.0 to account for imprecise dragging
			// 1. Hide the SVG and dragger
			salmonTl.to([motionPath, dragger], {
				opacity: 0,
				duration: 0.5,
			});

			// 2. Show the video with a fade-in and scale-up effect
			salmonTl.set(salmonVideoPlayer, {
				display: 'block',
				opacity: 0,
				scale: 0.8,
			});
			salmonTl.to(salmonVideoPlayer, {
				opacity: 1,
				scale: 1,
				duration: 1,
				onComplete: () => {
					salmonVideoPlayer.play();
					// Optional: Unmute the video after playback starts
					// videoPlayer.muted = false;
				},
			});
		}
	},
});
