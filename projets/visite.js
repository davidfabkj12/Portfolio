import { enhance } from './detail.js';
import * as THREE from '../assets/galaxie/lib/three.module.min.js';
import { exhibit } from './viewer.js';

const stage = document.querySelector('.stage');
enhance(stage);
const { build } = await import('./' + stage.dataset.model + '.js');
exhibit(THREE, build, stage, stage.dataset.eye.split(' ').map(Number));
